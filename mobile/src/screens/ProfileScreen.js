import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  FlatList,
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Toast from 'react-native-toast-message';
import { authService, profileService, applicationService } from '../services/api';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const currentUser = await authService.getCurrentUser();

      if (!currentUser) {
        // Not logged in, redirect to login
        Alert.alert(
          'Login Required',
          'Please login to view your profile',
          [{ text: 'OK', onPress: () => navigation.replace('Login') }]
        );
        return;
      }

      setUser(currentUser);

      try {
        if (currentUser.user_type === 'seeker') {
          const seekerProfile = await profileService.getSeekerProfile();
          setProfile(seekerProfile);
          setFormData(seekerProfile);

          const apps = await applicationService.getMyApplications();
          setApplications(apps);
        } else if (currentUser.user_type === 'employer') {
          const employerProfile = await profileService.getEmployerProfile();
          setProfile(employerProfile);
          setFormData(employerProfile);
        }
      } catch (error) {
        // If 404, profile doesn't exist yet
        if (error.response?.status === 404) {
          setProfile(null);
          setEditMode(true); // Start in edit mode to create profile
          // Initialize form data with empty values
          if (currentUser.user_type === 'seeker') {
            setFormData({
              full_name: '',
              phone: '',
              province: '',
              city: '',
              suburb: '',
              bio: '',
              skills: '',
              experience_level: 'entry',
              qualification: '',
            });
          } else {
            setFormData({
              company_name: '',
              contact_person: '',
              phone: '',
              province: '',
              city: '',
              suburb: '',
              description: '',
              website: '',
            });
          }
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to load profile',
          });
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load user data',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserData();
    setRefreshing(false);
  };

  const handleSave = async () => {
    // Basic validation
    if (user.user_type === 'seeker') {
      if (!formData.full_name || !formData.phone) {
        Toast.show({
          type: 'error',
          text1: 'Missing Information',
          text2: 'Please fill in at least name and phone',
        });
        return;
      }
    } else {
      if (!formData.company_name || !formData.phone) {
        Toast.show({
          type: 'error',
          text1: 'Missing Information',
          text2: 'Please fill in at least company name and phone',
        });
        return;
      }
    }

    try {
      setSaving(true);

      if (user.user_type === 'seeker') {
        if (profile) {
          await profileService.updateSeekerProfile(formData);
        } else {
          await profileService.createSeekerProfile(formData);
        }
      } else {
        if (profile) {
          await profileService.updateEmployerProfile(formData);
        } else {
          await profileService.createEmployerProfile(formData);
        }
      }

      Toast.show({
        type: 'success',
        text1: 'Profile Saved',
        text2: 'Your profile has been updated successfully',
      });
      setEditMode(false);
      await loadUserData(); // Reload to get updated data
    } catch (error) {
      console.error('Save error:', error);
      Toast.show({
        type: 'error',
        text1: 'Save Failed',
        text2: error.response?.data?.detail || 'Could not save profile',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData(profile);
      setEditMode(false);
    } else {
      // If no profile exists, we can't cancel out of edit mode
      Alert.alert(
        'Profile Incomplete',
        'Please complete your profile or logout'
      );
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await authService.logout();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const updateFormData = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const renderApplicationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.applicationCard}
      onPress={() => navigation.navigate('JobDetails', { jobId: item.job_id })}
    >
      <Text style={styles.jobTitle}>{item.job?.title || 'Job'}</Text>
      <Text style={styles.company}>{item.job?.company_name || ''}</Text>
      <Text style={styles.location}>
        {item.job?.city}, {item.job?.province}
      </Text>
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status) },
        ]}
      >
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
      <Text style={styles.date}>
        Applied: {new Date(item.created_at).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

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

  const calculateProfileCompleteness = () => {
    if (!profile) return 0;

    if (isSeekerProfile) {
      const fields = [
        'full_name',
        'phone',
        'province',
        'city',
        'suburb',
        'bio',
        'skills',
        'experience_level',
        'qualification',
      ];
      const filledFields = fields.filter((field) => {
        const value = profile[field];
        return value && value.toString().trim() !== '';
      });
      return Math.round((filledFields.length / fields.length) * 100);
    } else {
      const fields = [
        'company_name',
        'contact_person',
        'phone',
        'province',
        'city',
        'suburb',
        'description',
        'website',
      ];
      const filledFields = fields.filter((field) => {
        const value = profile[field];
        return value && value.toString().trim() !== '';
      });
      return Math.round((filledFields.length / fields.length) * 100);
    }
  };

  const getCompletenessColor = (percentage) => {
    if (percentage < 40) return '#ef4444'; // Red
    if (percentage < 70) return '#f59e0b'; // Orange
    return '#10b981'; // Green
  };

  if (loading) {
    return (
      <ScrollView style={styles.container}>
        {/* Header Skeleton */}
        <View style={styles.header}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 200, height: 20, marginBottom: 12 }} />
            <View style={{ width: 120, height: 28 }} />
          </SkeletonPlaceholder>
        </View>

        {/* Action Buttons Skeleton */}
        <View style={styles.actionButtons}>
          <SkeletonPlaceholder borderRadius={8}>
            <View style={{ width: '100%', height: 44 }} />
          </SkeletonPlaceholder>
        </View>

        {/* Profile Form Skeleton */}
        <View style={styles.section}>
          <SkeletonPlaceholder borderRadius={4}>
            <View style={{ width: 180, height: 22, marginBottom: 16 }} />
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={{ marginBottom: 24 }}>
                <View style={{ width: 100, height: 16, marginBottom: 8 }} />
                <View style={{ width: '100%', height: 44 }} />
              </View>
            ))}
          </SkeletonPlaceholder>
        </View>
      </ScrollView>
    );
  }

  if (!user) {
    return null;
  }

  const isSeekerProfile = user.user_type === 'seeker';
  const completenessPercentage = calculateProfileCompleteness();
  const completenessColor = getCompletenessColor(completenessPercentage);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.email}>{user.email}</Text>
        <View style={styles.userTypeBadge}>
          <Text style={styles.userTypeText}>
            {isSeekerProfile ? '🔍 Job Seeker' : '💼 Employer'}
          </Text>
        </View>
      </View>

      {/* Profile Completeness Indicator */}
      {profile && (
        <View style={styles.completenessContainer}>
          <View style={styles.completenessHeader}>
            <Text style={styles.completenessTitle}>Profile Completeness</Text>
            <Text
              style={[
                styles.completenessPercentage,
                { color: completenessColor },
              ]}
            >
              {completenessPercentage}%
            </Text>
          </View>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${completenessPercentage}%`,
                  backgroundColor: completenessColor,
                },
              ]}
            />
          </View>
          <Text style={styles.completenessHint}>
            {completenessPercentage === 100
              ? '✓ Your profile is complete!'
              : 'Complete your profile to increase visibility to employers'}
          </Text>
        </View>
      )}

      {/* Edit/Save Buttons */}
      <View style={styles.actionButtons}>
        {!editMode ? (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setEditMode(true)}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.saveButtons}>
            <TouchableOpacity
              style={[styles.cancelButton, { flex: 1, marginRight: 8 }]}
              onPress={handleCancel}
              disabled={saving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.saveButton,
                { flex: 1 },
                saving && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Profile Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Information</Text>

        {isSeekerProfile ? (
          // Job Seeker Fields
          <>
            <Text style={styles.label}>Full Name *</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.full_name}
                onChangeText={(text) => updateFormData('full_name', text)}
                placeholder="Your full name"
              />
            ) : (
              <Text style={styles.value}>{profile?.full_name || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Phone *</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => updateFormData('phone', text)}
                placeholder="0XX XXX XXXX"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{profile?.phone || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Province</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.province}
                onChangeText={(text) => updateFormData('province', text)}
                placeholder="e.g., Gauteng"
              />
            ) : (
              <Text style={styles.value}>{profile?.province || 'Not set'}</Text>
            )}

            <Text style={styles.label}>City</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.city}
                onChangeText={(text) => updateFormData('city', text)}
                placeholder="e.g., Johannesburg"
              />
            ) : (
              <Text style={styles.value}>{profile?.city || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Suburb</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.suburb}
                onChangeText={(text) => updateFormData('suburb', text)}
                placeholder="e.g., Sandton"
              />
            ) : (
              <Text style={styles.value}>{profile?.suburb || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Bio</Text>
            {editMode ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.bio}
                onChangeText={(text) => updateFormData('bio', text)}
                placeholder="Tell employers about yourself"
                multiline
                numberOfLines={4}
              />
            ) : (
              <Text style={styles.value}>{profile?.bio || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Skills</Text>
            {editMode ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.skills}
                onChangeText={(text) => updateFormData('skills', text)}
                placeholder="e.g., Customer service, Driving, Cleaning"
                multiline
                numberOfLines={3}
              />
            ) : (
              <Text style={styles.value}>{profile?.skills || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Experience Level</Text>
            {editMode ? (
              <View style={styles.pickerContainer}>
                {['entry', 'mid', 'senior'].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.pickerOption,
                      formData.experience_level === level &&
                        styles.pickerOptionSelected,
                    ]}
                    onPress={() => updateFormData('experience_level', level)}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        formData.experience_level === level &&
                          styles.pickerOptionTextSelected,
                      ]}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.value}>
                {profile?.experience_level
                  ? profile.experience_level.charAt(0).toUpperCase() +
                    profile.experience_level.slice(1)
                  : 'Not set'}
              </Text>
            )}

            <Text style={styles.label}>Qualification</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.qualification}
                onChangeText={(text) => updateFormData('qualification', text)}
                placeholder="e.g., Matric, Diploma"
              />
            ) : (
              <Text style={styles.value}>
                {profile?.qualification || 'Not set'}
              </Text>
            )}
          </>
        ) : (
          // Employer Fields
          <>
            <Text style={styles.label}>Company Name *</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.company_name}
                onChangeText={(text) => updateFormData('company_name', text)}
                placeholder="Your company name"
              />
            ) : (
              <Text style={styles.value}>
                {profile?.company_name || 'Not set'}
              </Text>
            )}

            <Text style={styles.label}>Contact Person</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.contact_person}
                onChangeText={(text) => updateFormData('contact_person', text)}
                placeholder="Name of contact person"
              />
            ) : (
              <Text style={styles.value}>
                {profile?.contact_person || 'Not set'}
              </Text>
            )}

            <Text style={styles.label}>Phone *</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => updateFormData('phone', text)}
                placeholder="0XX XXX XXXX"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{profile?.phone || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Province</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.province}
                onChangeText={(text) => updateFormData('province', text)}
                placeholder="e.g., Gauteng"
              />
            ) : (
              <Text style={styles.value}>{profile?.province || 'Not set'}</Text>
            )}

            <Text style={styles.label}>City</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.city}
                onChangeText={(text) => updateFormData('city', text)}
                placeholder="e.g., Johannesburg"
              />
            ) : (
              <Text style={styles.value}>{profile?.city || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Suburb</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.suburb}
                onChangeText={(text) => updateFormData('suburb', text)}
                placeholder="e.g., Sandton"
              />
            ) : (
              <Text style={styles.value}>{profile?.suburb || 'Not set'}</Text>
            )}

            <Text style={styles.label}>Company Description</Text>
            {editMode ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => updateFormData('description', text)}
                placeholder="About your company"
                multiline
                numberOfLines={4}
              />
            ) : (
              <Text style={styles.value}>
                {profile?.description || 'Not set'}
              </Text>
            )}

            <Text style={styles.label}>Website</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={formData.website}
                onChangeText={(text) => updateFormData('website', text)}
                placeholder="https://www.example.com"
                autoCapitalize="none"
                keyboardType="url"
              />
            ) : (
              <Text style={styles.value}>{profile?.website || 'Not set'}</Text>
            )}
          </>
        )}
      </View>

      {/* Quick Actions Section (Job Seekers Only) */}
      {isSeekerProfile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('SavedJobs')}
          >
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIcon}>❤️</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Saved Jobs</Text>
              <Text style={styles.actionSubtitle}>View your saved opportunities</Text>
            </View>
            <Text style={styles.actionChevron}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Applications Section (Job Seekers Only) */}
      {isSeekerProfile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Applications</Text>
          {applications.length > 0 ? (
            <FlatList
              data={applications}
              renderItem={renderApplicationItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.emptyText}>No applications yet</Text>
          )}
        </View>
      )}

      {/* Logout Button */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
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
    alignItems: 'center',
  },
  email: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  userTypeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  userTypeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  completenessContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  completenessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completenessTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  completenessPercentage: {
    fontSize: 18,
    fontWeight: '700',
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  completenessHint: {
    fontSize: 12,
    color: '#64748b',
  },
  actionButtons: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  editButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtons: {
    flexDirection: 'row',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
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
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  value: {
    fontSize: 15,
    color: '#1e293b',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1e293b',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pickerOption: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    alignItems: 'center',
  },
  pickerOptionSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  pickerOptionText: {
    color: '#64748b',
    fontSize: 14,
  },
  pickerOptionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  applicationCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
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
    marginBottom: 4,
  },
  location: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    color: '#94a3b8',
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fce7f3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#64748b',
  },
  actionChevron: {
    fontSize: 24,
    color: '#cbd5e1',
    fontWeight: '300',
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
});
