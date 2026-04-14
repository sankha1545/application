import AntDesign from '@expo/vector-icons/AntDesign';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Button } from 'heroui-native/button';
import { Card } from 'heroui-native/card';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HeroInput } from '@/components/auth/hero-input';
import { apiFetch, apiFetchFormData } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { passwordSchema } from '@/lib/validators/auth';
import { profileUpdateSchema, type ProfileUpdateValues } from '@/lib/validators/profile';
import { useAuthFlow } from '@/providers/auth-flow-provider';

type ProfileResponse = {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    name: string;
    email: string;
    image: string | null;
  };
  profile: {
    firstName: string;
    lastName: string;
    country: string;
    state: string;
    address: string;
    avatarUrl: string | null;
    authSource: string;
    onboardingCompletedAt: string | null;
  };
};

type CountryOption = {
  label: string;
  value: string;
};

type PickerMode = 'country' | 'state';

export default function ProfileScreen() {
  const router = useRouter();
  const { accountStatus, refreshAccountStatus, showSuccessToast } = useAuthFlow();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [form, setForm] = useState<ProfileUpdateValues>({
    firstName: '',
    lastName: '',
    country: '',
    state: '',
    address: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showPicker, setShowPicker] = useState<PickerMode | null>(null);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [stateOptions, setStateOptions] = useState<CountryOption[]>([]);
  const [isCountriesLoading, setIsCountriesLoading] = useState(false);
  const [isStatesLoading, setIsStatesLoading] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const displayName = useMemo(() => {
    if (profile?.user.name) {
      return profile.user.name;
    }

    return accountStatus?.name ?? 'Your profile';
  }, [accountStatus?.name, profile?.user.name]);

  const initials = useMemo(() => {
    return displayName
      .split(' ')
      .map((value) => value.trim()[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [displayName]);

  const avatarSource = profile?.profile.avatarUrl ?? profile?.user.image ?? null;

  useEffect(() => {
    const loadCountries = async () => {
      setIsCountriesLoading(true);

      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2');
        if (!response.ok) {
          throw new Error('Unable to load countries.');
        }

        const payload = (await response.json()) as {
          name?: { common?: string };
          cca2?: string;
        }[];

        setCountryOptions(
          payload
            .map((item) => ({
              label: item.name?.common ?? '',
              value: item.name?.common ?? '',
            }))
            .filter((item) => Boolean(item.value))
            .sort((left, right) => left.label.localeCompare(right.label)),
        );
      } catch (caughtError) {
        console.error('Country lookup failed:', caughtError);
      } finally {
        setIsCountriesLoading(false);
      }
    };

    loadCountries();
  }, []);

  useEffect(() => {
    const loadStates = async () => {
      if (!form.country) {
        setStateOptions([]);
        return;
      }

      setIsStatesLoading(true);

      try {
        const response = await fetch('https://countriesnow.space/api/v0.1/countries/states', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ country: form.country }),
        });

        if (!response.ok) {
          throw new Error('Unable to load states.');
        }

        const payload = (await response.json()) as {
          data?: {
            states?: { name?: string }[];
          };
        };

        setStateOptions(
          (payload.data?.states ?? [])
            .map((item) => ({
              label: item.name ?? '',
              value: item.name ?? '',
            }))
            .filter((item) => Boolean(item.value))
            .sort((left, right) => left.label.localeCompare(right.label)),
        );
      } catch (caughtError) {
        console.error('State lookup failed:', caughtError);
        setStateOptions([]);
      } finally {
        setIsStatesLoading(false);
      }
    };

    loadStates();
  }, [form.country]);

  useEffect(() => {
    const loadProfile = async () => {
      setError(null);

      try {
        const response = await apiFetch<ProfileResponse>('/api/account/profile');
        setProfile(response);
        setForm({
          firstName: response.user.firstName || response.profile.firstName,
          lastName: response.user.lastName || response.profile.lastName,
          country: response.profile.country,
          state: response.profile.state,
          address: response.profile.address,
        });
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'We could not load your profile.',
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = <K extends keyof ProfileUpdateValues>(field: K, value: ProfileUpdateValues[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleOpenEditor = () => {
    setPickerSearch('');
    setIsEditing(true);
  };

  const handleCloseEditor = () => {
    setShowPicker(null);
    setIsEditing(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSelectCountry = (country: string) => {
    setForm((current) => ({
      ...current,
      country,
      state: '',
    }));
    setShowPicker(null);
    setPickerSearch('');
  };

  const handleSelectState = (state: string) => {
    setForm((current) => ({
      ...current,
      state,
    }));
    setShowPicker(null);
    setPickerSearch('');
  };

  const handleSave = async () => {
    setError(null);
    setIsSaving(true);

    try {
      const values = profileUpdateSchema.parse(form);
      const response = await apiFetch<{ success: true; profile: ProfileResponse['profile'] }>(
        '/api/account/profile',
        {
          method: 'PUT',
          body: JSON.stringify(values),
        },
      );

      setProfile((current) =>
        current
          ? {
              ...current,
              user: {
                ...current.user,
                name: `${values.firstName} ${values.lastName}`.trim(),
              },
              profile: {
                ...current.profile,
                ...response.profile,
              },
            }
          : current,
      );
      setIsEditing(false);
      showSuccessToast('Profile updated', 'Your changes were saved successfully.');
      await refreshAccountStatus();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'We could not save your profile.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setError(null);
    setIsChangingPassword(true);

    try {
      const nextPassword = passwordSchema.parse(newPassword);

      if (nextPassword !== confirmPassword) {
        throw new Error('Passwords do not match.');
      }

      const result = await authClient.changePassword({
        currentPassword,
        newPassword: nextPassword,
        revokeOtherSessions: false,
      });

      if (result.error) {
        throw new Error(result.error.message ?? 'Unable to change password.');
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showSuccessToast('Password updated', 'Your password has been changed successfully.');
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'We could not change your password.',
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePickPhoto = async () => {
    setError(null);

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError('Please allow photo library access to upload a profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      setIsUploading(true);

      const asset = result.assets[0];
      const uploadFormData = new FormData();

      uploadFormData.append('image', {
        uri: asset.uri,
        name: asset.fileName ?? 'profile-photo.jpg',
        type: asset.mimeType ?? 'image/jpeg',
      } as never);

      const response = await apiFetchFormData<{ success: true; avatarUrl: string }>(
        '/api/account/profile-picture',
        uploadFormData,
      );

      setProfile((current) =>
        current
          ? {
              ...current,
              user: {
                ...current.user,
                image: response.avatarUrl,
              },
              profile: {
                ...current.profile,
                avatarUrl: response.avatarUrl,
              },
            }
          : current,
      );
      showSuccessToast('Profile photo updated', 'Your new photo is now live.');
      await refreshAccountStatus();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'We could not upload your photo.',
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
      setShowLogoutModal(false);
      router.replace('/login');
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'We could not sign you out.',
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingShell}>
          <ActivityIndicator color="#c2410c" size="large" />
          <Text style={styles.loadingText}>Loading your profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.avatarShell}>
              {avatarSource ? (
                <Image contentFit="cover" source={{ uri: avatarSource }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarFallbackText}>{initials || 'U'}</Text>
                </View>
              )}

              {isEditing ? (
                <Pressable
                  onPress={handlePickPhoto}
                  style={({ pressed }) => [
                    styles.cameraButton,
                    pressed ? styles.cameraButtonPressed : null,
                  ]}>
                  {isUploading ? (
                    <ActivityIndicator color="#111827" size="small" />
                  ) : (
                    <AntDesign name="camera" size={16} color="#111827" />
                  )}
                </Pressable>
              ) : null}
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>Profile</Text>
              <Text style={styles.title}>{displayName}</Text>
              <Text style={styles.subtitle}>{profile?.user.email ?? accountStatus?.email}</Text>
              <View style={styles.pillRow}>
                <View style={styles.pill}>
                  <Text style={styles.pillText}>Account ready</Text>
                </View>
                <View style={styles.pillSoft}>
                  <Text style={styles.pillSoftText}>{profile?.profile.authSource}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.heroActions}>
            <Button
              className="h-12 flex-1 items-center justify-center rounded-2xl bg-accent px-4"
              onPress={handleOpenEditor}>
              <Text style={styles.primaryButtonText}>Edit profile</Text>
            </Button>

            <Button
              className="h-12 flex-1 items-center justify-center rounded-2xl bg-surface-secondary px-4"
              onPress={() => setShowLogoutModal(true)}
              variant="secondary">
              <Text style={styles.secondaryButtonText}>Sign out</Text>
            </Button>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Card className="rounded-[28px] border border-black/6 bg-surface shadow-sm">
          <Card.Body className="gap-4 p-5">
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Account details</Text>
              <Text style={styles.sectionHint}>Pulled from your authenticated account</Text>
            </View>

            <InfoRow label="Email" value={profile?.user.email ?? ''} />
            <InfoRow label="First name" value={profile?.profile.firstName ?? ''} />
            <InfoRow label="Last name" value={profile?.profile.lastName ?? ''} />
            <InfoRow label="Country" value={profile?.profile.country || 'Not set'} />
            <InfoRow label="State" value={profile?.profile.state || 'Not set'} />
            <InfoRow label="Address" value={profile?.profile.address || 'Not set'} />
          </Card.Body>
        </Card>

        <Card className="rounded-[28px] border border-black/6 bg-surface-secondary">
          <Card.Body className="gap-3 p-5">
            <Text style={styles.sectionTitle}>Session</Text>
            <Text style={styles.sessionCopy}>
              Confirmed profile data stays in the backend database and remains available on future
              visits.
            </Text>
          </Card.Body>
        </Card>
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={handleCloseEditor}
        transparent
        visible={isEditing}>
        <View style={styles.modalBackdrop}>
          <View style={styles.editorModalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.editorHeader}>
                <View>
                  <Text style={styles.modalTitle}>Edit profile</Text>
                  <Text style={styles.modalCopy}>
                    Update the details saved in your backend profile record.
                  </Text>
                </View>

                <Pressable onPress={handleCloseEditor} style={styles.closeChip}>
                  <Text style={styles.closeChipText}>Close</Text>
                </Pressable>
              </View>

              <View style={styles.editorSection}>
                <View style={styles.row}>
                  <View style={styles.halfColumn}>
                    <HeroInput
                      label="First name"
                      onChangeText={(value) => handleChange('firstName', value)}
                      placeholder="John"
                      value={form.firstName}
                    />
                  </View>
                  <View style={styles.halfColumn}>
                    <HeroInput
                      label="Last name"
                      onChangeText={(value) => handleChange('lastName', value)}
                      placeholder="Doe"
                      value={form.lastName}
                    />
                  </View>
                </View>

                <HeroInput
                  editable={false}
                  label="Email"
                  placeholder="Your email address"
                  value={profile?.user.email ?? accountStatus?.email ?? ''}
                />

                <Pressable
                  onPress={() => {
                    setPickerSearch('');
                    setShowPicker('country');
                  }}
                  style={styles.selectField}>
                  <Text style={styles.selectLabel}>Country</Text>
                  <Text style={styles.selectValue}>
                    {form.country || (isCountriesLoading ? 'Loading countries...' : 'Choose country')}
                  </Text>
                </Pressable>

                <Pressable
                  disabled={!form.country}
                  onPress={() => {
                    setPickerSearch('');
                    setShowPicker('state');
                  }}
                  style={({ pressed }) => [
                    styles.selectField,
                    !form.country ? styles.selectFieldDisabled : null,
                    pressed ? styles.selectFieldPressed : null,
                  ]}>
                  <Text style={styles.selectLabel}>State</Text>
                  <Text style={styles.selectValue}>
                    {form.state || (isStatesLoading ? 'Loading states...' : 'Choose state')}
                  </Text>
                </Pressable>

                <View>
                  <Text style={styles.fieldLabel}>Address</Text>
                  <TextInput
                    multiline
                    onChangeText={(value) => handleChange('address', value)}
                    placeholder="House number, street, city"
                    placeholderTextColor="#6b7280"
                    style={styles.textArea}
                    value={form.address}
                  />
                </View>

                <View style={styles.modalActionRow}>
                  <Button
                    className="h-12 flex-1 items-center justify-center rounded-2xl bg-surface px-4"
                    isDisabled={isSaving}
                    onPress={handleCloseEditor}
                    variant="secondary">
                    <Text style={styles.secondaryButtonText}>Cancel</Text>
                  </Button>

                  <Button
                    className="h-12 flex-1 items-center justify-center rounded-2xl bg-accent px-4"
                    isDisabled={isSaving}
                    onPress={handleSave}>
                    <View style={styles.inlineButtonContent}>
                      {isSaving ? <ActivityIndicator color="#111827" size="small" /> : null}
                      <Text
                        style={[
                          styles.primaryButtonText,
                          isSaving ? styles.buttonTextWithIcon : null,
                        ]}>
                        {isSaving ? 'Saving...' : 'Save changes'}
                      </Text>
                    </View>
                  </Button>
                </View>

                <Button
                  className="h-12 items-center justify-center rounded-2xl bg-surface-secondary px-4"
                  isDisabled={isUploading}
                  onPress={handlePickPhoto}
                  variant="secondary">
                  <View style={styles.inlineButtonContent}>
                    {isUploading ? <ActivityIndicator color="#111827" size="small" /> : null}
                    <Text
                      style={[
                        styles.secondaryButtonText,
                        isUploading ? styles.buttonTextWithIcon : null,
                      ]}>
                      {isUploading ? 'Uploading photo...' : 'Upload profile picture'}
                    </Text>
                  </View>
                </Button>

                <View style={styles.passwordSection}>
                  <Text style={styles.sectionTitle}>Password</Text>
                  <Text style={styles.passwordNote}>
                    Password values are never fetched from the backend. Enter a new password here
                    to change it.
                  </Text>

                  <HeroInput
                    label="Current password"
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    secureTextEntry
                    value={currentPassword}
                  />

                  <HeroInput
                    label="New password"
                    onChangeText={setNewPassword}
                    placeholder="Create a new password"
                    secureTextEntry
                    value={newPassword}
                  />

                  <HeroInput
                    label="Confirm new password"
                    onChangeText={setConfirmPassword}
                    placeholder="Retype the new password"
                    secureTextEntry
                    value={confirmPassword}
                  />

                  <Button
                    className="h-12 items-center justify-center rounded-2xl bg-surface px-4"
                    isDisabled={isChangingPassword}
                    onPress={handleChangePassword}
                    variant="secondary">
                    <View style={styles.inlineButtonContent}>
                      {isChangingPassword ? (
                        <ActivityIndicator color="#111827" size="small" />
                      ) : null}
                      <Text
                        style={[
                          styles.secondaryButtonText,
                          isChangingPassword ? styles.buttonTextWithIcon : null,
                        ]}>
                        {isChangingPassword ? 'Updating...' : 'Update password'}
                      </Text>
                    </View>
                  </Button>
                </View>

                <Text style={styles.passwordNote}>
                  Password is not returned by the backend for security.
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
        transparent
        visible={showLogoutModal}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Sign out?</Text>
            <Text style={styles.modalCopy}>
              You&apos;ll be sent back to the login screen and your session will be cleared.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowLogoutModal(false)}
                style={({ pressed }) => [
                  styles.modalSecondaryAction,
                  pressed ? styles.modalPressed : null,
                ]}>
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleSignOut}
                style={({ pressed }) => [
                  styles.modalPrimaryAction,
                  pressed ? styles.modalPressed : null,
                ]}>
                {isSigningOut ? (
                  <ActivityIndicator color="#111827" size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>Yes, sign out</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowPicker(null)}
        transparent
        visible={Boolean(showPicker)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.pickerModalCard}>
            <View style={styles.editorHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {showPicker === 'country' ? 'Select country' : 'Select state'}
                </Text>
                <Text style={styles.modalCopy}>
                  {showPicker === 'country'
                    ? 'Choose your country from the public country list.'
                    : 'Choose the state for the selected country.'}
                </Text>
              </View>

              <Pressable onPress={() => setShowPicker(null)} style={styles.closeChip}>
                <Text style={styles.closeChipText}>Close</Text>
              </Pressable>
            </View>

            <TextInput
              onChangeText={setPickerSearch}
              placeholder="Search..."
              placeholderTextColor="#6b7280"
              style={styles.searchInput}
              value={pickerSearch}
            />

            <View style={styles.pickerListShell}>
              <FlatList
                data={(
                  showPicker === 'country'
                    ? countryOptions
                    : stateOptions
                ).filter((item) =>
                  item.label.toLowerCase().includes(pickerSearch.trim().toLowerCase()),
                )}
                keyExtractor={(item) => item.value}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() =>
                      showPicker === 'country'
                        ? handleSelectCountry(item.value)
                        : handleSelectState(item.value)
                    }
                    style={({ pressed }) => [
                      styles.pickerItem,
                      pressed ? styles.pickerItemPressed : null,
                    ]}>
                    <Text style={styles.pickerItemText}>{item.label}</Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyStateText}>
                    {showPicker === 'country'
                      ? 'No countries found.'
                      : form.country
                        ? 'No states found for this country.'
                        : 'Select a country first.'}
                  </Text>
                }
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not set'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 14,
  },
  loadingShell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#4b5563',
    fontSize: 14,
  },
  heroCard: {
    borderRadius: 32,
    padding: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
    gap: 18,
  },
  heroTopRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  avatarShell: {
    width: 92,
    height: 92,
    borderRadius: 46,
    position: 'relative',
    overflow: 'visible',
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#e2e8f0',
  },
  avatarFallback: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: '#fff7ed',
    fontSize: 28,
    fontWeight: '800',
  },
  cameraButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fbbf24',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  cameraButtonPressed: {
    transform: [{ scale: 0.96 }],
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#c2410c',
  },
  title: {
    color: '#111827',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
  },
  subtitle: {
    color: '#4b5563',
    fontSize: 14,
    lineHeight: 20,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  pill: {
    borderRadius: 999,
    backgroundColor: '#fff7ed',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillText: {
    color: '#c2410c',
    fontSize: 12,
    fontWeight: '700',
  },
  pillSoft: {
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillSoftText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  inlineButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonTextWithIcon: {
    marginLeft: 8,
  },
  errorBanner: {
    borderRadius: 20,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 14,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  sectionHeader: {
    gap: 2,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHint: {
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 18,
  },
  infoRow: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 4,
  },
  infoLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  infoValue: {
    color: '#111827',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfColumn: {
    flex: 1,
  },
  fieldLabel: {
    marginBottom: 8,
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  textArea: {
    minHeight: 118,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#dbe4ee',
    backgroundColor: '#ffffff',
    color: '#111827',
    fontSize: 15,
    lineHeight: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    textAlignVertical: 'top',
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
  },
  sessionCopy: {
    color: '#4b5563',
    fontSize: 14,
    lineHeight: 21,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 28,
    backgroundColor: '#ffffff',
    padding: 22,
    gap: 14,
  },
  editorModalCard: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '88%',
    borderRadius: 28,
    backgroundColor: '#ffffff',
    padding: 22,
  },
  pickerModalCard: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '80%',
    borderRadius: 28,
    backgroundColor: '#ffffff',
    padding: 22,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  closeChip: {
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  closeChipText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
  },
  modalTitle: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '900',
  },
  modalCopy: {
    color: '#4b5563',
    fontSize: 14,
    lineHeight: 20,
  },
  editorSection: {
    gap: 14,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalSecondaryAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
  },
  modalPrimaryAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: '#fbbf24',
  },
  modalPressed: {
    transform: [{ scale: 0.98 }],
  },
  selectField: {
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe4ee',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 6,
  },
  selectFieldDisabled: {
    opacity: 0.6,
  },
  selectFieldPressed: {
    transform: [{ scale: 0.99 }],
  },
  selectLabel: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  selectValue: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 21,
  },
  searchInput: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbe4ee',
    backgroundColor: '#f8fafc',
    color: '#111827',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  pickerListShell: {
    flex: 1,
  },
  pickerItem: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
  },
  pickerItemPressed: {
    backgroundColor: '#fff7ed',
    borderColor: '#fbbf24',
  },
  pickerItemText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyStateText: {
    color: '#6b7280',
    fontSize: 14,
    lineHeight: 20,
    paddingVertical: 12,
  },
  passwordNote: {
    color: '#6b7280',
    fontSize: 12,
    lineHeight: 18,
  },
  passwordSection: {
    gap: 12,
    paddingTop: 6,
  },
});
