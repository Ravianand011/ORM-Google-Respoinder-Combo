import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiStar, FiSend, FiCheck } from 'react-icons/fi';
import { getReview, respondReview, ignoreReview } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const StarRating = ({ rating }: { rating: number }) => (
  <div style={{ display: 'flex', gap: '2px' }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <FiStar
        key={star}
        size={18}
        className={star <= rating ? 'star' : 'star-empty'}
        fill={star <= rating ? '#FBBF24' : 'none'}
      />
    ))}
  </div>
);

interface ReviewData {
  review: {
    _id: string;
    reviewerName: string;
    reviewText: string;
    rating: number;
    postedAt: string;
    sentiment: string;
    sentimentScore?: number;
    profileId?: { profileName: string };
  };
  response?: {
    finalText?: string;
    generatedText?: string;
  };
}

export default function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [responseText, setResponseText] = useState('');

  const { data, isLoading } = useQuery<ReviewData>({
    queryKey: ['review', id],
    queryFn: () => getReview(id!) as Promise<ReviewData>
  });

  useEffect(() => {
    if (data?.response) {
      setResponseText(data.response?.finalText || data.response?.generatedText || '');
    }
  }, [data]);

  const respondMutation = useMutation({
    mutationFn: (finalText: string) => respondReview(id!, { finalText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['review', id] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Response sent!');
      navigate('/');
    },
    onError: () => {
      toast.error('Failed to send response');
    }
  });

  const ignoreMutation = useMutation({
    mutationFn: () => ignoreReview(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review ignored');
      navigate('/');
    },
    onError: () => {
      toast.error('Failed to ignore review');
    }
  });

  if (isLoading) return <p>Loading...</p>;

  const review = data?.review;

  return (
    <div>
      <button className="btn btn-ghost" onClick={() => navigate('/')} style={{ marginBottom: '1rem' }}>
        <FiArrowLeft size={18} />
        Back to Dashboard
      </button>

      {review && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontWeight: 600 }}>{review.reviewerName}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                {review.profileId?.profileName} • {formatDistanceToNow(new Date(review.postedAt), { addSuffix: true })}
              </p>
            </div>
            <StarRating rating={review.rating} />
          </div>

          <p style={{ lineHeight: 1.6, marginBottom: '1rem' }}>{review.reviewText}</p>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className={`badge badge-${review.sentiment === 'POSITIVE' ? 'success' : review.sentiment === 'NEGATIVE' ? 'danger' : 'warning'}`}>
              {review.sentiment}
            </span>
            {review.sentimentScore !== undefined && (
              <span className="badge badge-gray">
                Score: {Math.round(review.sentimentScore * 100)}%
              </span>
            )}
          </div>
        </div>
      )}

      {/* Response */}
      <div className="card">
        <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Response</h3>
        
        <textarea
          className="input"
          value={responseText}
          onChange={(e) => setResponseText(e.target.value)}
          rows={5}
          style={{ resize: 'vertical' }}
        />

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
          <button
            className="btn btn-primary"
            onClick={() => respondMutation.mutate(responseText)}
            disabled={respondMutation.isPending || !responseText.trim()}
          >
            <FiSend size={18} />
            {respondMutation.isPending ? 'Sending...' : 'Send Response'}
          </button>
          
          <button
            className="btn btn-secondary"
            onClick={() => ignoreMutation.mutate()}
            disabled={ignoreMutation.isPending}
          >
            <FiCheck size={18} />
            Ignore
          </button>
        </div>
      </div>
    </div>
  );
}