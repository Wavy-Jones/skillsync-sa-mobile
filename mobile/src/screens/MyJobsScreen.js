import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { authService, applicationService } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function MyJobsScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);

      if (currentUser && currentUser.user_type === 'seeker') {
        const apps = await applicationService.getMyApplications();
        setApplications(apps);
      }
    } catch (error) {
      console.error('Error loading my jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return '#f59e0b';
      case 'REVIEWED':
        return '#3b82f6';
      case 'ACCEPTED':
        return '#10b981';
      case 'REJECTED':
        return '#ef4444';
      default:
        return '#64748b';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return '⏳';
      case 'REVIEWED':
        return '👁️';
      case 'ACCEPTED':
        return '✅';
      case 'REJECTED':
        return '❌';
      default:
        return '📄';
    }
  };

  const renderApplicationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.applicationCard}
      onPress={() => navigation.navigate('JobDetails', { jobId: item.job_id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.jobIcon}>
          <Text style={styles.jobIconText}>
            {item.job?.title?.charAt(0) || 'J'}
          </Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.jobTitle}>{item.job?.title || 'Job'}</Text>
          <Text style={styles.company}>
            {item.job?.city}, {item.job?.province}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status) },
        ]}
      >
        <Text style={styles.statusIcon}>{getStatusIcon(item.status)}</Text>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>

      <View style={styles.metaInfo}>
        <Text style={styles.metaText}>
          📅 Applied: {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>

      {item.cover_letter && (
        <View style={styles.coverLetterPreview}>
          <Text style={styles.coverLetterLabel}>Cover Letter:</Text>
          <Text style={styles.coverLetterText} numberOfLines={2}>
            {item.cover_letter}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 180, height: 28, marginBottom: 8 }} />
            <View style={{ width: 140, height: 16 }} />
          </SkeletonPlaceholder>
        </View>

        {/* Application Cards Skeleton */}
        <View style={styles.listContainer}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.applicationCard}>
              <SkeletonPlaceholder borderRadius={4}>
                <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                  <View style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <View style={{ width: '70%', height: 18, marginBottom: 8 }} />
                    <View style={{ width: '50%', height: 14 }} />
                  </View>
                </View>
                <View style={{ width: 100, height: 28, marginBottom: 12 }} />
                <View style={{ width: '60%', height: 14 }} />
              </SkeletonPlaceholder>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Jobs</Text>
        </View>
        <EmptyState
          icon="🔐"
          title="Login Required"
          subtitle="Sign in to view your applications and saved jobs"
          actionText="Go to Login"
          onAction={() => navigation.navigate('Login')}
        />
      </View>
    );
  }

  const isSeekerProfile = user.user_type === 'seeker';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {isSeekerProfile ? 'My Applications' : 'My Posted Jobs'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {isSeekerProfile
            ? `${applications.length} applications`
            : 'Manage your job postings'}
        </Text>
      </View>

      {/* Content */}
      {isSeekerProfile ? (
        <FlatList
          data={applications}
          renderItem={renderApplicationItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="📝"
              title="No applications yet"
              subtitle="Start applying for jobs and track your applications here"
              actionText="Browse Jobs"
              onAction={() => navigation.navigate('HomeTab')}
            />
          }
        />
      ) : (
        // Employer view - placeholder for future implementation
        <EmptyState
          icon="🏢"
          title="Post Jobs Feature"
          subtitle="Coming soon! You'll be able to post and manage job listings here"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  jobIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jobIconText: {
    color: '#2563eb',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  company: {
    fontSize: 14,
    color: '#64748b',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 12,
  },
  statusIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  metaInfo: {
    marginBottom: 8,
  },
  metaText: {
    fontSize: 13,
    color: '#64748b',
  },
  coverLetterPreview: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  coverLetterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4,
  },
  coverLetterText: {
    fontSize: 13,
    color: '#475569',
  },
});
