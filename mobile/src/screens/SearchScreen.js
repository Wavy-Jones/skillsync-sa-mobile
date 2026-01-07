import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Toast from 'react-native-toast-message';
import { jobService } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function SearchScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const provinces = [
    'All Provinces',
    'Gauteng',
    'Western Cape',
    'KwaZulu-Natal',
    'Eastern Cape',
    'Free State',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Northern Cape',
  ];

  const jobTypes = [
    'All Types',
    'permanent',
    'long_term',
    'short_term',
    'piece',
  ];

  const handleSearch = async () => {
    try {
      setLoading(true);
      setHasSearched(true);

      const filters = {};
      if (searchQuery) filters.search = searchQuery;
      if (selectedProvince && selectedProvince !== 'All Provinces')
        filters.province = selectedProvince;
      if (selectedJobType && selectedJobType !== 'All Types')
        filters.job_type = selectedJobType;

      const results = await jobService.getJobs(filters);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      Toast.show({
        type: 'error',
        text1: 'Search Failed',
        text2: 'Failed to search jobs. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderJobItem = ({ item }) => (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => navigation.navigate('JobDetails', { jobId: item.id })}
    >
      <View style={styles.jobHeader}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyInitial}>
            {item.title?.charAt(0) || 'J'}
          </Text>
        </View>
        <View style={styles.jobInfo}>
          <Text style={styles.jobTitle}>{item.title}</Text>
          <Text style={styles.location}>
            {item.suburb}, {item.city}
          </Text>
        </View>
      </View>

      {item.salary_min && item.salary_max && (
        <Text style={styles.salary}>
          💰 R{item.salary_min.toLocaleString()} - R
          {item.salary_max.toLocaleString()}/month
        </Text>
      )}

      <View style={styles.tags}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{item.job_type}</Text>
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{item.category}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search Jobs</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Search Input */}
        <View style={styles.searchSection}>
          <View style={styles.searchInputContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Job title, company, or keywords..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersSection}>
          <Text style={styles.filterLabel}>Province</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterChips}
          >
            {provinces.map((province) => (
              <TouchableOpacity
                key={province}
                style={[
                  styles.chip,
                  selectedProvince === province && styles.chipSelected,
                ]}
                onPress={() => setSelectedProvince(province)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedProvince === province && styles.chipTextSelected,
                  ]}
                >
                  {province}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.filterLabel}>Job Type</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterChips}
          >
            {jobTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.chip,
                  selectedJobType === type && styles.chipSelected,
                ]}
                onPress={() => setSelectedJobType(type)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedJobType === type && styles.chipTextSelected,
                  ]}
                >
                  {type === 'All Types' ? type : type.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Search Button */}
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>
            {loading ? 'Searching...' : 'Search Jobs'}
          </Text>
        </TouchableOpacity>

        {/* Results */}
        {loading && (
          <View style={styles.resultsSection}>
            <SkeletonPlaceholder borderRadius={4}>
              <View style={{ width: 150, height: 20, marginBottom: 16 }} />
            </SkeletonPlaceholder>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.jobCard}>
                <SkeletonPlaceholder borderRadius={4}>
                  <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                    <View style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <View style={{ width: '80%', height: 18, marginBottom: 8 }} />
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
        )}

        {!loading && hasSearched && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>
              {searchResults.length} Jobs Found
            </Text>
            <FlatList
              data={searchResults}
              renderItem={renderJobItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              ListEmptyComponent={
                <EmptyState
                  icon="🔍"
                  title="No jobs found"
                  subtitle="Try adjusting your search criteria or filters to find more opportunities"
                />
              }
            />
          </View>
        )}
      </ScrollView>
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
  },
  content: {
    flex: 1,
  },
  searchSection: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1e293b',
  },
  filtersSection: {
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 12,
    marginTop: 8,
  },
  filterChips: {
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  chipText: {
    fontSize: 14,
    color: '#64748b',
    textTransform: 'capitalize',
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  searchButton: {
    backgroundColor: '#2563eb',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  resultsSection: {
    padding: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },
  jobCard: {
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
  jobHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  companyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  companyInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  jobInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: '#64748b',
  },
  salary: {
    fontSize: 15,
    fontWeight: '600',
    color: '#10b981',
    marginBottom: 12,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
