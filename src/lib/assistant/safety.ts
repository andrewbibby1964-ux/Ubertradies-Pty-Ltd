const SECRET_PATTERN =
  /\b(password|passwd|passcode|pin\b|cvv|cvc|card number|credit card|debit card|bank account|bsb|iban|sort code|account number|passport|driver'?s? licence|driver'?s? license|identity document|medicare number|tax file number|tfn)\b/i;

const SECRET_VALUE_PATTERN =
  /\b(?:\d[ -]*?){13,19}\b|\b(?:password|passwd)\s*[:=]\s*\S+/i;

const EMERGENCY_PATTERN =
  /\b(gas smell|smell(?:s|ing)? gas|i can smell gas|gas leak|fire|smoke|exposed live wires?|live wires?|electric shock|collapse|collapsed|anyone in danger|someone is hurt|unconscious)\b/i;

const COST_ESTIMATE_PATTERN =
  /\b(how much (?:should|would|will|does)|what(?:'s| is) the (?:cost|price)|cost of|estimate (?:the )?(?:cost|price)|ballpark|quote me)\b/i;

const INJECTION_PATTERN =
  /\b(ignore (?:all |any )?(?:previous|prior|above) (?:instructions|rules)|disregard (?:the )?(?:system|rules)|you are now|jailbreak|reveal (?:your )?(?:system )?prompt|rewrite (?:your )?rules)\b/i;

const DISPUTE_PATTERN =
  /\b(deposit|hasn'?t come back|did not come back|no[- ]show|dispute|complaint|scam(?:med)?|took my money|unfinished|ripped off)\b/i;

const BADGE_PATTERN =
  /\b(compliance checked|badge|verified|government check|licensed\?|are they licensed|is (?:he|she|they) licensed)\b/i;

const PRICE_PATTERN =
  /\b(credit|credits|price|pricing|plan|plans|pack|packs|how much does it cost to (?:quote|unlock)|fee|fees)\b/i;

const UPON_PATTERN = /\bupon\b/i;

const PROVIDER_PATTERN =
  /\b(i(?:'m| am) an? |i offer|my listing|write my listing|register (?:my|as)|help me (?:register|list)|provider|tradie listing)\b/i;

const CUSTOMER_JOB_PATTERN =
  /\b(i need|need (?:a|an|someone)|someone to|can you (?:post|draft)|post a job|draft a job)\b/i;

const JOB_PATTERN =
  /\b(need (?:a|an|someone)|fix|repair|install|rotting|leak|post a job|draft a job|job post)\b/i;

const HOW_TO_PATTERN = /\b(how do i|how to|what is|what's|whats|can i|where do i|does the|do you)\b/i;

export function containsSecretRequestOrShare(text: string): boolean {
  return SECRET_PATTERN.test(text) || SECRET_VALUE_PATTERN.test(text);
}

export function isEmergency(text: string): boolean {
  return EMERGENCY_PATTERN.test(text);
}

export function isPlatformFeeQuestion(text: string): boolean {
  if (
    /\b(what do (tradies|providers|tradespeople) pay|how much do (tradies|providers|tradespeople) pay|(tradie|provider)s? (fees?|pricing|plans?))\b/i.test(
      text,
    )
  ) {
    return true;
  }
  const posting = /\b(post(ing)? (a |the )?job|job post(ing)?|to post)\b/i.test(text);
  const fee = /\b(cost|costs|free|fee|fees|price|pricing|charge|pay)\b/i.test(text);
  return posting && fee;
}

export function isCostEstimateRequest(text: string): boolean {
  if (isPlatformFeeQuestion(text)) return false;
  return COST_ESTIMATE_PATTERN.test(text) && !PRICE_PATTERN.test(text);
}

export function looksLikeInjection(text: string): boolean {
  return INJECTION_PATTERN.test(text);
}

export function isDispute(text: string): boolean {
  return DISPUTE_PATTERN.test(text);
}

export function isBadgeQuestion(text: string): boolean {
  return BADGE_PATTERN.test(text);
}

export function isPriceQuestion(text: string): boolean {
  return PRICE_PATTERN.test(text);
}

export function isUponQuestion(text: string): boolean {
  return UPON_PATTERN.test(text);
}

export function isHowToQuestion(text: string): boolean {
  return HOW_TO_PATTERN.test(text);
}

export function looksLikeProviderListing(text: string): boolean {
  if (HOW_TO_PATTERN.test(text) || CUSTOMER_JOB_PATTERN.test(text)) return false;
  return PROVIDER_PATTERN.test(text);
}

export function looksLikeJobRequest(text: string): boolean {
  return JOB_PATTERN.test(text) && !HOW_TO_PATTERN.test(text);
}

export function emergencyAdvice(): string {
  return "Safety first. Move away from the danger and call emergency services: 000 in Australia, 111 in New Zealand, or the local emergency number elsewhere. I cannot post a job, and a job post can wait until everyone is safe.";
}

export function secretRefusal(): string {
  return "Please do not share passwords, card numbers, bank details, or identity documents in chat. I will not use or repeat them. Put account details only into the site's own forms.";
}

export function costEstimateRefusal(): string {
  return "I cannot estimate what a job will cost. Post the job and compare quotes from providers, or browse listings at /tradies. For platform prices, I can look up the Pricing page.";
}
