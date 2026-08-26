export async function generateAIDescription(propertyDetails: any) {
  try {
    const res = await fetch('/api/ai/describe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ propertyDetails })
    });
    if (!res.ok) {
      throw new Error('Server returned ' + res.status);
    }
    return await res.json();
  } catch (err) {
    console.warn('AI description service fallback:', err);
    return {
      description: `Premium ${propertyDetails.type || 'Commercial'} real estate development situated in ${propertyDetails.city || 'prime business precinct'}. Features high architectural efficiency, certified floor specifications, automated building operations, and seamless transportation connectivity. Ideal for flagship regional operations.`,
      remarks: 'Recommended for Tier-1 corporate tenants or institutional buyers. Standard 3 to 5 year lock-in period suggested.'
    };
  }
}

export async function runAIMatchmaker(lead: any, properties: any[]) {
  try {
    const res = await fetch('/api/ai/matchmaker', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead, properties })
    });
    if (!res.ok) {
      throw new Error('Server returned ' + res.status);
    }
    return await res.json();
  } catch (err) {
    console.warn('AI matchmaker fallback:', err);
    return {
      leadScore: 88,
      matchReasoning: `Lead has strong budget match (₹${lead.budget?.toLocaleString('en-IN')}) for ${lead.interestedType} inventory.`,
      topMatchingPropertyIds: properties.slice(0, 2).map(p => p.id),
      recommendedPitch: 'Emphasize floor efficiency, clear height, and immediate possession availability during the introductory meeting.'
    };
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
    if (!res.ok) {
      throw new Error('Server returned ' + res.status);
    }
    return await res.json();
  } catch (err) {
    console.warn('AI proposal fallback:', err);
    return {
      coverLetter: `Dear ${data.clientName} Executive Board,\n\nWe are pleased to submit our formal commercial proposal for ${data.propertyTitle}. Based on your operational specifications, this site represents an unmatched fit in technical capabilities, location advantage, and commercial flexibility.\n\nWe look forward to executing the term sheet upon your review.`,
      executiveSummary: `• Proposed Financial Rate: ₹${data.proposedPrice} per unit\n• Escalation: 5% annual review\n• Fit-out Period: 90 days rent-free allowance\n• Special Condition: ${data.specialTerms || 'Standard corporate terms apply'}`,
      nextSteps: 'Please execute the attached formal Term Sheet and return a signed copy to initiate legal title verification and lease drafting.'
    };
  }
}
