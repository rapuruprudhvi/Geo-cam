import axios from 'axios';

export const uploadVideoToAPI = async (videoUri: string, apiEndpoint: string, metadata: any): Promise<boolean> => {
  try {
    // Create form data
    const formData = new FormData();
    formData.append('video', {
      uri: videoUri,
      type: 'video/mp4',
      name: `video_${Date.now()}.mp4`,
    } as any);
    formData.append('metadata', JSON.stringify(metadata));

    // Upload to API
    const response = await axios.post(apiEndpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000, // 120 seconds timeout for large videos
    });

    return response.status === 200 || response.status === 201;
  } catch (error) {
    console.error('Error uploading video to API:', error);
    return false;
  }
};
