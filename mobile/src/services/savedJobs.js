import AsyncStorage from '@react-native-async-storage/async-storage';

const SAVED_JOBS_KEY = '@saved_jobs';

export const savedJobsService = {
  // Get all saved job IDs
  getSavedJobIds: async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVED_JOBS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error getting saved jobs:', error);
      return [];
    }
  },

  // Check if a job is saved
  isJobSaved: async (jobId) => {
    try {
      const savedIds = await savedJobsService.getSavedJobIds();
      return savedIds.includes(jobId);
    } catch (error) {
      console.error('Error checking if job is saved:', error);
      return false;
    }
  },

  // Save a job
  saveJob: async (jobId) => {
    try {
      const savedIds = await savedJobsService.getSavedJobIds();
      if (!savedIds.includes(jobId)) {
        savedIds.push(jobId);
        await AsyncStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(savedIds));
      }
      return true;
    } catch (error) {
      console.error('Error saving job:', error);
      return false;
    }
  },

  // Unsave a job
  unsaveJob: async (jobId) => {
    try {
      const savedIds = await savedJobsService.getSavedJobIds();
      const filtered = savedIds.filter((id) => id !== jobId);
      await AsyncStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error unsaving job:', error);
      return false;
    }
  },

  // Toggle save status
  toggleSaveJob: async (jobId) => {
    const isSaved = await savedJobsService.isJobSaved(jobId);
    if (isSaved) {
      return await savedJobsService.unsaveJob(jobId);
    } else {
      return await savedJobsService.saveJob(jobId);
    }
  },
};
