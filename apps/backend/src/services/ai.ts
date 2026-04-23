let anthropicClient: any = null;

const getAnthropicClient = async () => {
  if (anthropicClient) return anthropicClient;
  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) return null;
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  anthropicClient = new Anthropic({ apiKey });
  return anthropicClient;
};

export interface SentimentResult {
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'UNKNOWN';
  score: number;
  summary: string;
}

export const analyzeSentiment = async (reviewText: string): Promise<SentimentResult> => {
  try {
    const anthropic = await getAnthropicClient();
    if (!anthropic) {
      return { sentiment: 'UNKNOWN', score: 0, summary: '' };
    }

    const truncatedText = reviewText.trim().substring(0, 2000);
    
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      system: `You are a sentiment analysis engine. Analyze the following customer review and return a JSON object with: 
{ sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'UNKNOWN', score: 0.0-1.0, summary: string (max 20 words) }. 
Return ONLY valid JSON, no explanation.`,
      messages: [{ role: 'user', content: truncatedText }]
    });
    
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    const parsed = JSON.parse(responseText.trim());
    
    return {
      sentiment: parsed.sentiment || 'UNKNOWN',
      score: parsed.score || 0,
      summary: parsed.summary || ''
    };
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return { sentiment: 'UNKNOWN', score: 0, summary: '' };
  }
};

export interface ResponseResult {
  generatedText: string;
}

export const generateResponse = async (
  businessName: string,
  reviewerName: string,
  rating: number,
  reviewText: string,
  sentiment: string
): Promise<ResponseResult> => {
  try {
    const anthropic = await getAnthropicClient();
    if (!anthropic) {
      return { generatedText: '' };
    }

    const truncatedText = reviewText.trim().substring(0, 2000);
    
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: `You are a professional customer relations manager for ${businessName}. You respond to customer reviews on behalf of the business. Your responses must always be:
  - Polite, warm, and professional
  - Personalized to the reviewer's comment
  - Concise (2-4 sentences max)
  - Appreciative for positive reviews
  - Empathetic and solution-oriented for negative reviews
  - Neutral and helpful for mixed reviews
  Never mention internal processes, never make promises you cannot keep, never argue or be defensive.
  Respond in the same language as the customer's review.`,
      messages: [{
        role: 'user',
        content: `Review by ${reviewerName}, Rating: ${rating}/5\nComment: ${truncatedText}\nSentiment detected: ${sentiment}\nPlease write a response.`
      }]
    });
    
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    
    return { generatedText: responseText.trim() };
  } catch (error) {
    console.error('Response generation error:', error);
    return { generatedText: '' };
  }
};