import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Toast from 'react-native-toast-message';
import { jobService, applicationService, authService } from '../services/api';
import { savedJobsService } from '../services/savedJobs';

export default function JobDetailsScreen({ route, navigation }) {
  const { jobId } = route.params;
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    loadJobDetails();
    loadUserInfo();
    loadSaveStatus();
  }, []);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      const data = await jobService.getJobDetails(jobId);
      setJob(data);
    } catch (error) {
      console.error('Error loading job:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load job details',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUserInfo = async () => {
    const user = await authService.getCurrentUser();
    setCurrentUser(user);
  };

  const loadSaveStatus = async () => {
    const saved = await savedJobsService.isJobSaved(jobId);
    setIsSaved(saved);
  };

  const handleToggleSave = async () => {
    const success = await savedJobsService.toggleSaveJob(jobId);
    if (success) {
      setIsSaved(!isSaved);
      Toast.show({
        type: 'success',
        text1: isSaved ? 'Job Removed' : 'Job Saved',
        text2: isSaved ? 'Removed from saved jobs' : 'You can view it in your saved jobs',
      });
    }
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now - posted) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just posted';
    if (diffInHours < 24) return `Posted ${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Posted yesterday';
    if (diffInDays < 7) return `Posted ${diffInDays}d ago`;
    if (diffInDays < 30) return `Posted ${Math.floor(diffInDays / 7)}w ago`;
    return `Posted ${Math.floor(diffInDays / 30)}mo ago`;
  };

  const handleApply = async () => {
    // Check if user is logged in
    if (!currentUser) {
      Alert.alert(
        'Login Required',
        'Please login to apply for this job',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') },
        ]
      );
      return;
    }

    // Check user type - only seekers can apply
    if (currentUser.user_type !== 'seeker') {
      Toast.show({
        type: 'info',
        text1: 'Not Available',
        text2: 'Only job seekers can apply for jobs',
      });
      return;
    }

    // Check if already applied
    if (hasApplied) {
      Toast.show({
        type: 'info',
        text1: 'Already Applied',
        text2: 'You have already applied for this job',
      });
      return;
    }

    // Prompt for cover letter (keeping Alert.prompt for user input)
    Alert.prompt(
      'Apply for Job',
      'Add a cover letter (optional)',
      async (coverLetter) => {
        try {
          setApplying(true);
          await applicationService.apply(job.id, {
            cover_letter: coverLetter || '',
          });

          setHasApplied(true);
          Toast.show({
            type: 'success',
            text1: 'Application Submitted!',
            text2: 'Your application has been sent to the employer',
          });
        } catch (error) {
          console.error('Application error:', error);
          Toast.show({
            type: 'error',
            text1: 'Application Failed',
            text2: error.response?.data?.detail || 'Could not submit application',
          });
        } finally {
          setApplying(false);
        }
      }
    );
  };

  if (loading) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: '90%', height: 28, marginBottom: 12 }} />
            <View style={{ width: '70%', height: 20, marginBottom: 12 }} />
            <View style={{ width: '60%', height: 16 }} />
          </SkeletonPlaceholder>
        </View>
        <View style={styles.infoRow}>
          <SkeletonPlaceholder borderRadius={8}>
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1, height: 60, marginRight: 8 }} />
              <View style={{ flex: 1, height: 60 }} />
            </View>
          </SkeletonPlaceholder>
        </View>
        <View style={styles.section}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 150, height: 22, marginBottom: 12 }} />
            <View style={{ width: '100%', height: 16, marginBottom: 8 }} />
            <View style={{ width: '95%', height: 16, marginBottom: 8 }} />
            <View style={{ width: '98%', height: 16, marginBottom: 8 }} />
            <View style={{ width: '90%', height: 16 }} />
          </SkeletonPlaceholder>
        </View>
      </ScrollView>
    );
  }

  if (!job) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  const showApplyButton =
    currentUser && currentUser.user_type === 'seeker' && !hasApplied;
  const showLoginButton = !currentUser;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Enhanced Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.companyIconLarge}>
              <Text style={styles.companyInitialLarge}>
                {job.title?.charAt(0) || 'J'}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={[styles.iconButton, isSaved && styles.iconButtonActive]}
                onPress={handleToggleSave}
              >
                <Text style={styles.iconButtonText}>
                  {isSaved ? '❤️' : '🤍'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.company}>{job.employer?.company_name || 'Company'}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              📍 {job.suburb}, {job.city}
            </Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.metaText}>
              {getTimeAgo(job.posted_date)}
            </Text>
          </View>

          {/* Job Type & Category Tags */}
          <View style={styles.tagsRow}>
            {job.job_type && (
              <View style={[styles.tagBadge, styles.tagPrimary]}>
                <Text style={styles.tagPrimaryText}>
                  {job.job_type.replace('_', ' ')}
                </Text>
              </View>
            )}
            {job.category && (
              <View style={styles.tagBadge}>
                <Text style={styles.tagText}>
                  {job.category.replace('_', ' ')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Highlights Section */}
        <View style={styles.highlightsSection}>
          <View style={styles.highlightCard}>
            <Text style={styles.highlightIcon}>💰</Text>
            <View style={styles.highlightContent}>
              <Text style={styles.highlightLabel}>Salary Range</Text>
              <Text style={styles.highlightValue}>
                {job.salary_min && job.salary_max
                  ? `R${job.salary_min.toLocaleString()} - R${job.salary_max.toLocaleString()}`
                  : 'Not specified'}
              </Text>
            </View>
          </View>
          <View style={styles.highlightCard}>
            <Text style={styles.highlightIcon}>📅</Text>
            <View style={styles.highlightContent}>
              <Text style={styles.highlightLabel}>Start Date</Text>
              <Text style={styles.highlightValue}>
                {job.start_date
                  ? new Date(job.start_date).toLocaleDateString()
                  : 'Immediate'}
              </Text>
            </View>
          </View>
          <View style={styles.highlightCard}>
            <Text style={styles.highlightIcon}>💻</Text>
            <View style={styles.highlightContent}>
              <Text style={styles.highlightLabel}>Remote Option</Text>
              <Text style={styles.highlightValue}>
                {job.remote_option ? 'Available' : 'On-site'}
              </Text>
            </View>
          </View>
          <View style={styles.highlightCard}>
            <Text style={styles.highlightIcon}>🎓</Text>
            <View style={styles.highlightContent}>
              <Text style={styles.highlightLabel}>Qualification</Text>
              <Text style={styles.highlightValue}>
                {job.qualification_required ? 'Required' : 'Not required'}
              </Text>
            </View>
          </View>
        </View>

        {hasApplied && (
          <View style={styles.appliedBanner}>
            <Text style={styles.appliedText}>✓ You have applied for this job</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.description}>{job.description}</Text>
        </View>

        {job.requirements && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Requirements</Text>
            <Text style={styles.description}>{job.requirements}</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {showApplyButton && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.applyButton, applying && styles.applyButtonDisabled]}
            onPress={handleApply}
            disabled={applying}
          >
            {applying ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.applyButtonText}>Apply Now</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {showLoginButton && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Login to Apply</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748b',
  },
  errorText: {
    fontSize: 16,
    color: '#64748b',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  companyIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyInitialLarge: {
    color: '#2563eb',
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  iconButtonActive: {
    backgroundColor: '#fce7f3',
  },
  iconButtonText: {
    fontSize: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  company: {
    fontSize: 18,
    color: '#64748b',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  metaDot: {
    fontSize: 14,
    color: '#94a3b8',
    marginHorizontal: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  tagPrimary: {
    backgroundColor: '#dbeafe',
  },
  tagText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  tagPrimaryText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  highlightsSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  highlightCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  highlightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  highlightContent: {
    flex: 1,
  },
  highlightLabel: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 4,
    fontWeight: '500',
  },
  highlightValue: {
    fontSize: 13,
    color: '#1e293b',
    fontWeight: '600',
  },
  appliedBanner: {
    backgroundColor: '#10b981',
    padding: 12,
    alignItems: 'center',
  },
  appliedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  applyButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
