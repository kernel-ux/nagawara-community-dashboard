import { computeCompositeIndex, round1 } from './metrics.js';

export function computeDashboardFromData({
  zones,
  domains,
  indicators,
  observations,
  facilities,
  reports,
  yearParam = '2026',
  zoneParam = 'ALL',
}) {
  const availableYears = [...new Set(observations.map((r) => r.year))].sort((a, b) => a - b);
  const year = availableYears.includes(Number(yearParam))
    ? Number(yearParam)
    : availableYears[availableYears.length - 1] || 2026;
  const prevYear = availableYears.includes(year - 1) ? year - 1 : year;

  const validZoneIds = new Set(zones.map((z) => z.id));
  const selectedZone = validZoneIds.has(zoneParam) ? zoneParam : 'ALL';

  const obsMap = new Map();
  for (const row of observations) {
    obsMap.set(`${row.year}:${row.zone_id}:${row.indicator_id}`, row);
  }

  const zonesEnriched = zones.map((z) => {
    const domainScores = {};
    for (const d of domains) {
      const domainInds = indicators.filter((i) => i.domain_id === d.id);
      let sum = 0;
      let count = 0;
      for (const ind of domainInds) {
        const obs = obsMap.get(`${year}:${z.id}:${ind.id}`);
        if (obs) {
          sum += obs.normalized_score;
          count++;
        }
      }
      domainScores[d.id] = count ? round1(sum / count) : 0;
    }
    const compositeScore = computeCompositeIndex(domainScores);
    const openIssues = reports.filter(
      (r) => r.zone_id === z.id && r.status !== 'Resolved'
    ).length;

    return {
      ...z,
      domainScores,
      compositeScore,
      openIssues,
    };
  });

  const activeZones =
    selectedZone === 'ALL' ? zones : zones.filter((z) => z.id === selectedZone);
  const totalActivePop = activeZones.reduce((acc, z) => acc + z.population_2026, 0);

  function getAggregatedIndicator(ind, targetYear) {
    let weightedRaw = 0;
    let weightedNorm = 0;
    let weightSum = 0;
    const byZone = {};

    for (const z of zones) {
      const obs = obsMap.get(`${targetYear}:${z.id}:${ind.id}`);
      if (obs) {
        byZone[z.id] = {
          raw_value: obs.raw_value,
          normalized_score: obs.normalized_score,
          updated_at: obs.updated_at,
        };
      }
    }

    for (const z of activeZones) {
      const obs = obsMap.get(`${targetYear}:${z.id}:${ind.id}`);
      if (obs) {
        const w = selectedZone === 'ALL' ? z.population_2026 : 1;
        weightedRaw += obs.raw_value * w;
        weightedNorm += obs.normalized_score * w;
        weightSum += w;
      }
    }

    return {
      raw_value: weightSum ? round1(weightedRaw / weightSum) : 0,
      normalized_score: weightSum ? round1(weightedNorm / weightSum) : 0,
      byZone,
    };
  }

  const indicatorsEnriched = indicators.map((ind) => {
    const curr = getAggregatedIndicator(ind, year);
    const prev = getAggregatedIndicator(ind, prevYear);
    return {
      ...ind,
      raw_value: curr.raw_value,
      normalized_score: curr.normalized_score,
      prev_raw_value: prev.raw_value,
      prev_normalized_score: prev.normalized_score,
      delta_score: round1(curr.normalized_score - prev.normalized_score),
      byZone: curr.byZone,
    };
  });

  const domainsEnriched = domains.map((d) => {
    const domInds = indicatorsEnriched.filter((i) => i.domain_id === d.id);
    const score = domInds.length
      ? round1(domInds.reduce((a, b) => a + b.normalized_score, 0) / domInds.length)
      : 0;
    const prevScore = domInds.length
      ? round1(domInds.reduce((a, b) => a + b.prev_normalized_score, 0) / domInds.length)
      : 0;
    const openReports = reports.filter(
      (r) =>
        r.domain_id === d.id &&
        r.status !== 'Resolved' &&
        (selectedZone === 'ALL' || r.zone_id === selectedZone)
    ).length;

    return {
      ...d,
      score,
      prevScore,
      yoyDelta: round1(score - prevScore),
      indicatorCount: domInds.length,
      openReports,
      facilityCount: facilities.filter(
        (f) => f.domain_id === d.id && (selectedZone === 'ALL' || f.zone_id === selectedZone)
      ).length,
    };
  });

  const trends = availableYears.map((yr) => {
    const row = { year: yr };
    const domainScoresForYear = {};
    for (const d of domains) {
      const domInds = indicators.filter((i) => i.domain_id === d.id);
      let sum = 0;
      let cnt = 0;
      for (const ind of domInds) {
        const agg = getAggregatedIndicator(ind, yr);
        sum += agg.normalized_score;
        cnt++;
      }
      const val = cnt ? round1(sum / cnt) : 0;
      row[d.id] = val;
      domainScoresForYear[d.id] = val;
    }
    row.composite = computeCompositeIndex(domainScoresForYear);
    return row;
  });

  const priorityCandidates = [];
  for (const ind of indicatorsEnriched) {
    for (const z of activeZones) {
      const zData = ind.byZone[z.id];
      if (zData) {
        priorityCandidates.push({
          indicator_id: ind.id,
          code: ind.code,
          indicator_name: ind.name,
          domain_id: ind.domain_id,
          zone_id: z.id,
          zone_short_name: z.short_name,
          raw_value: zData.raw_value,
          unit: ind.unit,
          target_value: ind.target_value,
          normalized_score: zData.normalized_score,
        });
      }
    }
  }
  priorityCandidates.sort((a, b) => a.normalized_score - b.normalized_score);

  const compositeMap = {};
  for (const d of domainsEnriched) compositeMap[d.id] = d.score;
  const compositeScore = computeCompositeIndex(compositeMap);

  const prevCompositeMap = {};
  for (const d of domainsEnriched) prevCompositeMap[d.id] = d.prevScore;
  const prevCompositeScore = computeCompositeIndex(prevCompositeMap);

  const reportSummary = {
    total: reports.length,
    reported: reports.filter((r) => r.status === 'Reported').length,
    underReview: reports.filter((r) => r.status === 'Under Review').length,
    resolved: reports.filter((r) => r.status === 'Resolved').length,
  };

  return {
    meta: {
      wardNumber: 23,
      wardName: 'Nagavara (Nagawara)',
      city: 'Bengaluru',
      municipality: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
      zoneOffice: 'Byatarayanapura Zone',
      constituency: 'Sarvagnanagar',
      areaSqKm: 2.06,
      census2011Population: 35264,
      estimated2026Population: totalActivePop,
      activeYear: year,
      availableYears,
      selectedZone,
      compositeScore,
      compositeDelta: round1(compositeScore - prevCompositeScore),
    },
    zones: zonesEnriched,
    domains: domainsEnriched,
    indicators: indicatorsEnriched,
    trends,
    facilities,
    reports,
    reportSummary,
    priorities: priorityCandidates.slice(0, 6),
  };
}

export function generateCsvFromPayload(payload) {
  const headers = [
    'Code',
    'Domain',
    'Indicator',
    'Unit',
    'Direction',
    'Target',
    'Bengaluru_Avg',
    'Selected_Value',
    'Normalized_Score',
    ...payload.zones.map((z) => `${z.short_name}_Raw`),
    ...payload.zones.map((z) => `${z.short_name}_Score`),
  ];

  const domainLookup = Object.fromEntries(payload.domains.map((d) => [d.id, d.short_name]));
  const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const lines = [headers.map(escapeCsv).join(',')];
  for (const ind of payload.indicators) {
    const row = [
      ind.code,
      domainLookup[ind.domain_id] || ind.domain_id,
      ind.name,
      ind.unit,
      ind.direction,
      ind.target_value,
      ind.bengaluru_avg,
      ind.raw_value,
      ind.normalized_score,
      ...payload.zones.map((z) => ind.byZone[z.id]?.raw_value ?? ''),
      ...payload.zones.map((z) => ind.byZone[z.id]?.normalized_score ?? ''),
    ];
    lines.push(row.map(escapeCsv).join(','));
  }
  return lines.join('\n');
}
