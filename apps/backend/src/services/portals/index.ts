import { decryptCredential } from '../../utils/encryption.js';

export interface ReviewData {
  externalReviewId: string;
  reviewerName: string;
  reviewText: string;
  rating: number;
  postedAt: Date;
}

export interface PortalAdapter {
  fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]>;
  postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean>;
}

const getAxios = async () => {
  // Lazy load axios to avoid startup memory spikes in constrained environments.
  const axiosModule = await import('axios');
  return axiosModule.default;
};

// Google My Business Adapter
export class GoogleMyBusinessAdapter implements PortalAdapter {
  async fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]> {
    try {
      const axios = await getAxios();
      const creds = decryptCredential(credentials) as any;
      const accessToken = creds?.accessToken;
      
      if (!accessToken) {
        console.log('No access token for Google My Business');
        return [];
      }
      
      // Use Google My Business API v4.9
      // Note: This requires proper OAuth setup
      const response = await axios.get(
        'https://mybusiness.googleapis.com/v4/accounts/{accountName}/locations/{locationName}/reviews',
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      
      return (response.data.reviews || []).map((r: any) => ({
        externalReviewId: r.reviewId,
        reviewerName: r.reviewer.displayName,
        reviewText: r.comment,
        rating: r.starRating,
        postedAt: new Date(r.createTime)
      }));
    } catch (error) {
      console.error('Google My Business fetch error:', error);
      return [];
    }
  }
  
  async postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean> {
    try {
      const axios = await getAxios();
      const creds = decryptCredential(credentials) as any;
      const accessToken = creds?.accessToken;
      
      if (!accessToken) return false;
      
      await axios.post(
        `https://mybusiness.googleapis.com/v4/${externalReviewId}/responses`,
        { comment: responseText },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      
      return true;
    } catch (error) {
      console.error('Google My Business post error:', error);
      return false;
    }
  }
}

// Google Maps Places Adapter
export class GoogleMapsAdapter implements PortalAdapter {
  async fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]> {
    try {
      const axios = await getAxios();
      const creds = decryptCredential(credentials) as any;
      const apiKey = creds?.accessToken; // Use accessToken field for API key
      
      if (!apiKey || !profileUrl) {
        console.log('Missing API key or profile URL for Google Maps');
        return [];
      }
      
      // Extract place ID from URL or use directly
      const placeId = profileUrl.includes('place/') 
        ? profileUrl.split('place/')[1].split('/')[0]
        : profileUrl;
      
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/details/json`,
        {
          params: {
            place_id: placeId,
            fields: 'reviews',
            key: apiKey
          }
        }
      );
      
      return (response.data.result?.reviews || []).map((r: any, i: number) => ({
        externalReviewId: `${placeId}_${i}_${Date.now()}`,
        reviewerName: r.author_name,
        reviewText: r.text,
        rating: r.rating,
        postedAt: new Date(r.time * 1000)
      }));
    } catch (error) {
      console.error('Google Maps fetch error:', error);
      return [];
    }
  }
  
  async postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean> {
    // Google Maps doesn't support direct review responses via API
    console.log('Google Maps does not support programmatic review responses');
    return false;
  }
}

// Yelp Adapter
export class YelpAdapter implements PortalAdapter {
  async fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]> {
    try {
      const axios = await getAxios();
      const creds = decryptCredential(credentials) as any;
      const apiKey = creds?.accessToken;
      
      if (!apiKey || !profileUrl) {
        console.log('Missing API key or profile URL for Yelp');
        return [];
      }
      
      // Extract business ID from URL
      const businessId = profileUrl.split('/').pop()?.split('?')[0];
      
      const response = await axios.get(
        `https://api.yelp.com/v3/businesses/${businessId}/reviews`,
        { headers: { Authorization: `Bearer ${apiKey}` } }
      );
      
      return (response.data.reviews || []).map((r: any) => ({
        externalReviewId: r.id,
        reviewerName: r.user.name,
        reviewText: r.text,
        rating: r.rating,
        postedAt: new Date(r.time_created)
      }));
    } catch (error) {
      console.error('Yelp fetch error:', error);
      return [];
    }
  }
  
  async postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean> {
    // Yelp doesn't support programmatic review responses via API
    console.log('Yelp does not support programmatic review responses');
    return false;
  }
}

// Zomato Adapter (stub)
export class ZomatoAdapter implements PortalAdapter {
  async fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]> {
    console.log('Zomato adapter: Not yet implemented');
    return [];
  }
  
  async postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean> {
    console.log('Zomato adapter: Not yet implemented');
    return false;
  }
}

// Custom Portal Adapter (stub)
export class CustomAdapter implements PortalAdapter {
  async fetchNewReviews(credentials: any, profileUrl?: string): Promise<ReviewData[]> {
    console.log('Custom portal adapter: Not yet implemented');
    return [];
  }
  
  async postResponse(credentials: any, externalReviewId: string, responseText: string): Promise<boolean> {
    console.log('Custom portal adapter: Not yet implemented');
    return false;
  }
}

// Factory function
export const getAdapter = (portalType: string): PortalAdapter => {
  switch (portalType) {
    case 'GOOGLE_MY_BUSINESS':
      return new GoogleMyBusinessAdapter();
    case 'GOOGLE_MAPS':
      return new GoogleMapsAdapter();
    case 'YELP':
      return new YelpAdapter();
    case 'ZOMATO':
      return new ZomatoAdapter();
    case 'CUSTOM':
    default:
      return new CustomAdapter();
  }
};