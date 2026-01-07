import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  TextInput,
  Modal,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Toast from 'react-native-toast-message';
import { jobService, authService } from '../services/api';
import { savedJobsService } from '../services/savedJobs';
import EmptyState from '../components/EmptyState';

export default function HomeScreen({ navigation }) {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState([]);

  const filters = [
    { key: 'all', label: '🔥 All Jobs', icon: '🔥' },
    { key: 'permanent', label: '💼 Full-time', icon: '💼' },
    { key: 'short_term', label: '⏰ Short-term', icon: '⏰' },
    { key: 'long_term', label: '📅 Contract', icon: '📅' },
  ];

  const sortOptions = [
    { key: 'newest', label: 'Newest First', icon: '🆕' },
    { key: 'oldest', label: 'Oldest First', icon: '📅' },
    { key: 'salary_high', label: 'Highest Salary', icon: '💰' },
    { key: 'salary_low', label: 'Lowest Salary', icon: '💵' },
  ];

  useEffect(() => {
    loadUserAndJobs();
  }, []);

  useEffect(() => {
    applyFilterAndSort();
  }, [selectedFilter, selectedSort, jobs]);

  const loadUserAndJobs = async () => {
    try {
      setLoading(true);
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);

      const data = await jobService.getJobs();
      setJobs(data);

      // Load saved job IDs
      const savedIds = await savedJobsService.getSavedJobIds();
      setSavedJobIds(savedIds);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (jobId) => {
    const success = await savedJobsService.toggleSaveJob(jobId);
    if (success) {
      const updatedSavedIds = await savedJobsService.getSavedJobIds();
      setSavedJobIds(updatedSavedIds);

      const isSaved = updatedSavedIds.includes(jobId);
      Toast.show({
        type: 'success',
        text1: isSaved ? 'Job Saved' : 'Job Removed',
        text2: isSaved ? 'You can view it in your saved jobs' : 'Removed from saved jobs',
      });
    }
  };

  const applyFilterAndSort = () => {
    // First, filter
    let result = jobs;
    if (selectedFilter !== 'all') {
      result = jobs.filter((job) => job.job_type === selectedFilter);
    }

    // Then, sort
    const sorted = [...result].sort((a, b) => {
      switch (selectedSort) {
        case 'newest':
          return new Date(b.posted_date) - new Date(a.posted_date);
        case 'oldest':
          return new Date(a.posted_date) - new Date(b.posted_date);
        case 'salary_high':
          return (b.salary_max || 0) - (a.salary_max || 0);
        case 'salary_low':
          return (a.salary_min || 0) - (b.salary_min || 0);
        default:
          return 0;
      }
    });

    setFilteredJobs(sorted);
  };

  const handleSortSelect = (sortKey) => {
    setSelectedSort(sortKey);
    setSortModalVisible(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserAndJobs();
    setRefreshing(false);
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now - posted) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return posted.toLocaleDateString();
  };

  const renderJobCardSkeleton = () => (
    <SkeletonPlaceholder borderRadius={4}>
      <View style={styles.jobCard}>
        <View style={styles.jobHeader}>
          <View style={[styles.companyIcon, { backgroundColor: '#e2e8f0' }]} />
          <View style={styles.jobHeaderInfo}>
            <View style={{ width: 200, height: 20, marginBottom: 8 }} />
            <View style={{ width: 150, height: 14 }} />
          </View>
        </View>
        <View style={{ width: 180, height: 16, marginBottom: 12 }} />
        <View style={styles.tagsContainer}>
          <View style={{ width: 80, height: 24, marginRight: 8 }} />
          <View style={{ width: 100, height: 24 }} />
        </View>
        <View style={styles.cardFooter}>
          <View style={{ flex: 1, height: 44, marginRight: 8 }} />
          <View style={{ width: 80, height: 44 }} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );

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
          <View style={styles.titleRow}>
            <Text style={styles.jobTitle} numberOfLines={1}>
              {item.title}
            </Text>
          </View>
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

      {/* Quick Actions */}
      <View style={styles.cardFooter}>
        <TouchableOpacity style={styles.applyButton}>
          <Text style={styles.applyButtonText}>Apply Now</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.saveButton,
            savedJobIds.includes(item.id) && styles.saveButtonActive,
          ]}
          onPress={() => handleToggleSave(item.id)}
        >
          <Text
            style={[
              styles.saveButtonText,
              savedJobIds.includes(item.id) && styles.saveButtonTextActive,
            ]}
          >
            {savedJobIds.includes(item.id) ? '❤️ Saved' : '🤍 Save'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {/* Enhanced Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.greetingSection}>
              <SkeletonPlaceholder borderRadius={4}>
                <View style={{ width: 150, height: 28, marginBottom: 8 }} />
                <View style={{ width: 200, height: 16 }} />
              </SkeletonPlaceholder>
            </View>
            <View style={styles.notificationIcon}>
              <Text style={styles.icon}>🔔</Text>
            </View>
          </View>

          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>
              Search jobs, companies...
            </Text>
          </View>
        </View>

        {/* Filter Chips Skeleton */}
        <View style={styles.filtersSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            <SkeletonPlaceholder borderRadius={20}>
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: 100, height: 32, marginRight: 8 }} />
                <View style={{ width: 120, height: 32, marginRight: 8 }} />
                <View style={{ width: 110, height: 32, marginRight: 8 }} />
                <View style={{ width: 100, height: 32 }} />
              </View>
            </SkeletonPlaceholder>
          </ScrollView>
        </View>

        {/* Jobs Count Skeleton */}
        <View style={styles.jobsCount}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 150, height: 20 }} />
          </SkeletonPlaceholder>
        </View>

        {/* Skeleton Job Cards */}
        <ScrollView contentContainerStyle={styles.listContainer}>
          {renderJobCardSkeleton()}
          {renderJobCardSkeleton()}
          {renderJobCardSkeleton()}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Enhanced Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>
              👋 Hi{user ? `, ${user.email.split('@')[0]}` : ''}!
            </Text>
            <Text style={styles.locationText}>
              📍 Johannesburg, Gauteng
            </Text>
          </View>
          <TouchableOpacity
            style={styles.notificationIcon}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.notificationBadge}>3</Text>
            <Text style={styles.icon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate('Search')}
          activeOpacity={0.8}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>
            Search jobs, companies...
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter Chips */}
      <View style={styles.filtersSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScroll}
          style={{ flex: 1 }}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(filter.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter.key && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setSortModalVisible(true)}
        >
          <Text style={styles.sortButtonIcon}>⇅</Text>
          <Text style={styles.sortButtonText}>Sort</Text>
        </TouchableOpacity>
      </View>

      {/* Jobs Count */}
      <View style={styles.jobsCount}>
        <Text style={styles.jobsCountText}>
          {filteredJobs.length} Jobs Available
        </Text>
      </View>

      {/* Jobs List */}
      <FlatList
        data={filteredJobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="💼"
            title="No jobs available"
            subtitle="Check back later or try adjusting your filters to see more opportunities"
          />
        }
      />

      {/* Sort Modal */}
      <Modal
        visible={sortModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSortModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort By</Text>
              <TouchableOpacity onPress={() => setSortModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.sortOption,
                  selectedSort === option.key && styles.sortOptionSelected,
                ]}
                onPress={() => handleSortSelect(option.key)}
              >
                <Text style={styles.sortOptionIcon}>{option.icon}</Text>
                <Text
                  style={[
                    styles.sortOptionText,
                    selectedSort === option.key && styles.sortOptionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {selectedSort === option.key && (
                  <Text style={styles.sortOptionCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  greetingSection: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#dbeafe',
  },
  notificationIcon: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 10,
    zIndex: 1,
  },
  icon: {
    fontSize: 24,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  searchPlaceholder: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
  },
  filtersSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filtersScroll: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  jobsCount: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  jobsCountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    flex: 1,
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
  applyButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  saveButtonActive: {
    backgroundColor: '#fce7f3',
    borderColor: '#ec4899',
  },
  saveButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  saveButtonTextActive: {
    color: '#ec4899',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sortButtonIcon: {
    fontSize: 16,
    marginRight: 6,
    color: '#64748b',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  modalClose: {
    fontSize: 24,
    color: '#64748b',
    fontWeight: '300',
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#f8fafc',
  },
  sortOptionSelected: {
    backgroundColor: '#dbeafe',
  },
  sortOptionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  sortOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
  sortOptionTextSelected: {
    color: '#2563eb',
    fontWeight: '600',
  },
  sortOptionCheck: {
    fontSize: 20,
    color: '#2563eb',
    fontWeight: '700',
  },
});
