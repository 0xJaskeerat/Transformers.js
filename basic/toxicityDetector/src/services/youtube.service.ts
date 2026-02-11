import type { Comment } from "../types/comment.types";

/**
 * YouTubeService handles fetching comments from YouTube API
 */
class YouTubeService {
    /**
     * Extracts video ID from various YouTube URL formats
     */
    private extractVideoId(url: string): string | null {
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
            /youtube\.com\/embed\/([^&\n?#]+)/,
            /youtube\.com\/v\/([^&\n?#]+)/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match && match[1]) {
                return match[1];
            }
        }
        return null;
    }

    /**
     * Fetches top 20 comments from a YouTube video
     */
    async fetchComments(videoUrl: string): Promise<Comment[]> {
        const videoId = this.extractVideoId(videoUrl);
        const youtubeAPIKey = import.meta.env.VITE_YOUTUBE_API_KEY;

        if (!videoId) {
            throw new Error('Invalid YouTube URL. Please provide a valid video link.');
        }

        try {
            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/commentThreads?` +
                `part=snippet&videoId=${videoId}&maxResults=20&key=${youtubeAPIKey}`
            );

            if (!response.ok) {
                if (response.status === 403) {
                    throw new Error('Comments are disabled for this video or API quota exceeded.');
                }
                throw new Error('Failed to fetch comments. Please check the video URL.');
            }

            const data = await response.json();

            if (!data.items || data.items.length === 0) {
                throw new Error('No comments found for this video.');
            }

            return data.items.map((item: any, index: number) => ({
                id: item.id || `yt-${index}`,
                text: item.snippet.topLevelComment.snippet.textDisplay,
                timestamp: item.snippet.topLevelComment.snippet.publishedAt
            }));
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('An unexpected error occurred while fetching comments.');
        }
    }
}

export const youtubeService = new YouTubeService();
