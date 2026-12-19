async function safelyParseJSON(res: Response): Promise<any | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateAIDescription(propertyDetails: any) {
  try {
    const res = await fetch('/api/ai/describe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ propertyDetails })
    });
    const data = await safelyParseJSON(res);
    if (!res.ok || !data) {
      throw new Error('Server returned ' + res.status);
    }
    return data;
  } catch (err) {
    console.warn('AI description service fallback:', err);
    return {
      description: `Premium ${propertyDetails?.type || 'Commercial'} real estate development situated in ${propertyDetails?.city || 'prime business precinct'}. Features high architectural efficiency, certified floor specifications, automated building operations, and seamless transportation connectivity. Ideal for flagship regional operations.`,
      remarks: 'Recommended for Tier-1 corporate tenants or institutional buyers. Standard 3 to 5 year lock-in period suggested.'
    };
  }
}

export interface MatchmakerResult {
  leadScore: number;
  matchReasoning: string;
  recommendationReason: string;
  topMatchingPropertyIds: string[];
  recommendedPitch: string;
  matchedProperties: Array<{
    property: any;
    matchPercentage: number;
  }>;
}

export async function runAIMatchmaker(lead: any, properties: any[]): Promise<MatchmakerResult> {
  const safeProperties = Array.isArray(properties) ? properties : [];

  const hydrate = (raw: any): MatchmakerResult => {
    const score = Number.isFinite(Number(raw?.leadScore))
      ? Math.max(0, Math.min(100, Math.round(Number(raw.leadScore))))
      : 82;
    const reason =
      raw?.matchReasoning ||
      raw?.recommendationReason ||
      `Lead has strong compatibility for ${lead?.interestedType || 'commercial'} inventory${lead?.budget ? ` around ₹${Number(lead.budget).toLocaleString('en-IN')}` : ''}.`;

    const ids: string[] = Array.isArray(raw?.topMatchingPropertyIds)
      ? raw.topMatchingPropertyIds.map(String)
      : [];

    const matchedById = ids
      .map((id, idx) => {
        const prop = safeProperties.find(p => String(p.id) === id);
        if (!prop) return null;
        return {
          property: prop,
          matchPercentage: Math.max(70, Math.min(98, score - idx * 6))
        };
      })
      .filter((item): item is { property: any; matchPercentage: number } => Boolean(item));

    const fallbackMatches = safeProperties.slice(0, 3).map((prop, idx) => {
      const typeBoost = lead?.interestedType && String(prop.type || '').toLowerCase().includes(String(lead.interestedType).toLowerCase()) ? 8 : 0;
      const locBoost = lead?.locality && String(prop.location || prop.city || '').toLowerCase().includes(String(lead.locality).toLowerCase()) ? 6 : 0;
      return {
        property: prop,
        matchPercentage: Math.max(60, Math.min(96, 78 + typeBoost + locBoost - idx * 5))
      };
    });

    const matchedProperties = matchedById.length > 0 ? matchedById : fallbackMatches;

    return {
      leadScore: score,
      matchReasoning: reason,
      recommendationReason: reason,
      topMatchingPropertyIds: matchedProperties.map(m => String(m.property.id)),
      recommendedPitch:
        raw?.recommendedPitch ||
        'Emphasize floor efficiency, location connectivity, and immediate possession availability during the introductory meeting.',
      matchedProperties
    };
  };

  try {
    const res = await fetch('/api/ai/matchmaker', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead, properties: safeProperties })
    });
    const data = await safelyParseJSON(res);
    if (!res.ok || !data) {
      throw new Error('Server returned ' + res.status);
    }
    return hydrate(data);
  } catch (err) {
    console.warn('AI matchmaker fallback:', err);
    return hydrate({});
  }
}

export async function generateAIProposal(data: {
  clientName: string;
  propertyTitle: string;
  propertyType: string;
  proposedPrice: number;
  specialTerms: string;
}) {
  try {
    const res = await fetch('/api/ai/proposal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const parsed = await safelyParseJSON(res);
    if (!res.ok || !parsed) {
      throw new Error('Server returned ' + res.status);
    }
    return parsed;
  } catch (err) {
    console.warn('AI proposal fallback:', err);
    return {
      coverLetter: `Dear ${data.clientName} Executive Board,\n\nWe are pleased to submit our formal commercial proposal for ${data.propertyTitle}. Based on your operational specifications, this site represents an unmatched fit in technical capabilities, location advantage, and commercial flexibility.\n\nWe look forward to executing the term sheet upon your review.`,
      executiveSummary: `• Proposed Financial Rate: ₹${Number(data.proposedPrice || 0).toLocaleString('en-IN')} per unit\n• Escalation: 5% annual review\n• Fit-out Period: 90 days rent-free allowance\n• Special Condition: ${data.specialTerms || 'Standard corporate terms apply'}`,
      nextSteps: 'Please execute the attached formal Term Sheet and return a signed copy to initiate legal title verification and lease drafting.'
    };
  }
}
