import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Toast from 'react-native-toast-message';
import { savedJobsService } from '../services/savedJobs';
import { jobService } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function SavedJobsScreen({ navigation }) {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSavedJobs();
  }, []);

  const loadSavedJobs = async () => {
    try {
      setLoading(true);
      const savedIds = await savedJobsService.getSavedJobIds();

      // Fetch full job details for each saved ID
      const jobPromises = savedIds.map((id) => jobService.getJobDetails(id));
      const jobs = await Promise.all(jobPromises);

      setSavedJobs(jobs);
    } catch (error) {
      console.error('Error loading saved jobs:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load saved jobs',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSavedJobs();
    setRefreshing(false);
  };

  const handleUnsave = async (jobId) => {
    await savedJobsService.unsaveJob(jobId);
    setSavedJobs(savedJobs.filter((job) => job.id !== jobId));
    Toast.show({
      type: 'success',
      text1: 'Job Removed',
      text2: 'Removed from saved jobs',
    });
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now - posted) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just posted';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return posted.toLocaleDateString();
  };

  const renderJobItem = ({ item }) => (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => navigation.navigate('JobDetails', { jobId: item.id })}
      activeOpacity={0.7}
    >
      {/* Job Header with Company Icon */}
      <View style={styles.jobHeader}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyInitial}>
            {item.title?.charAt(0) || 'J'}
          </Text>
        </View>
        <View style={styles.jobHeaderInfo}>
          <Text style={styles.jobTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.location}>
            📍 {item.suburb}, {item.city} • {getTimeAgo(item.posted_date)}
          </Text>
        </View>
      </View>

      {/* Salary */}
      {item.salary_min && item.salary_max && (
        <View style={styles.salaryContainer}>
          <Text style={styles.salary}>
            💰 R{item.salary_min.toLocaleString()} - R
            {item.salary_max.toLocaleString()}
            <Text style={styles.salaryPeriod}>/month</Text>
          </Text>
        </View>
      )}

      {/* Tags */}
      <View style={styles.tagsContainer}>
        <View style={[styles.tag, styles.tagPrimary]}>
          <Text style={styles.tagPrimaryText}>
            {item.job_type?.replace('_', ' ')}
          </Text>
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText}>
            {item.category?.replace('_', ' ')}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.cardFooter}>
        <TouchableOpacity style={styles.viewButton}>
          <Text style={styles.viewButtonText}>View Details</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.unsaveButton}
          onPress={() => handleUnsave(item.id)}
        >
          <Text style={styles.unsaveButtonText}>❌ Remove</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 150, height: 28, marginBottom: 8 }} />
            <View style={{ width: 120, height: 16 }} />
          </SkeletonPlaceholder>
        </View>
        <View style={styles.listContainer}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.jobCard}>
              <SkeletonPlaceholder borderRadius={4}>
                <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                  <View style={{ width: 56, height: 56, borderRadius: 12, marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <View style={{ width: '80%', height: 20, marginBottom: 8 }} />
                    <View style={{ width: '60%', height: 14 }} />
                  </View>
                </View>
                <View style={{ width: '50%', height: 16, marginBottom: 12 }} />
                <View style={{ flexDirection: 'row' }}>
                  <View style={{ width: 80, height: 24, marginRight: 8 }} />
                  <View style={{ width: 100, height: 24 }} />
                </View>
              </SkeletonPlaceholder>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Jobs</Text>
        <Text style={styles.headerSubtitle}>
          {savedJobs.length} {savedJobs.length === 1 ? 'job' : 'jobs'} saved
        </Text>
      </View>

      {/* Jobs List */}
      <FlatList
        data={savedJobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="🤍"
            title="No saved jobs yet"
            subtitle="Save jobs you're interested in to easily find them later"
            actionText="Browse Jobs"
            onAction={() => navigation.navigate('HomeTab')}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#2563eb',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#dbeafe',
  },
  listContainer: {
    padding: 16,
  },
  jobCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  jobHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  companyIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  companyInitial: {
    color: '#2563eb',
    fontSize: 24,
    fontWeight: 'bold',
  },
  jobHeaderInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  location: {
    fontSize: 13,
    color: '#64748b',
  },
  salaryContainer: {
    marginBottom: 12,
  },
  salary: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
  },
  salaryPeriod: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748b',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 4,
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
  cardFooter: {
    flexDirection: 'row',
    gap: 8,
  },
  viewButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  unsaveButton: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  unsaveButtonText: {
    fontSize: 14,
    color: '#ef4444',
    fontWeight: '600',
  },
});
