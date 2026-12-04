
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";

import axios from "axios";
import * as Keychain from "react-native-keychain";
import Icon from "react-native-vector-icons/Ionicons";
import { launchImageLibrary } from "react-native-image-picker";

const API_URL = "https://api.fusiontaxi.com/api/v1";

const documentTypes = [
  "Aadhaar Card",
  "Driving License",
  "PAN Card",
  "Passport",
  "Voter ID",
];

const KycDocuments = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    dob: "",
    gender: "",
    user_type: "",
  });

  const [selectedDocument, setSelectedDocument] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");

  const [profileImage, setProfileImage] = useState(null);
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);

  const [existingProfileImage, setExistingProfileImage] = useState("");
  const [existingFrontImage, setExistingFrontImage] = useState("");
  const [existingBackImage, setExistingBackImage] = useState("");

  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [kycStatus, setKycStatus] = useState("");
// console.log("setExistingFrontImage",existingFrontImage)
  useEffect(() => {
    getkycData();
  }, []);

  const updateForm = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [key]: "",
    }));
  };

  // Fetch KYC details
  const getkycData = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const credentials = await Keychain.getGenericPassword();

      if (!credentials?.password) {
        setError("Authentication token nahi mila. Please login again.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/profile/kyc-details`,
        {
          headers: {
            Authorization: `Bearer ${credentials.password}`,
            Accept: "application/json",
          },
        }
      );

      console.log("KYC GET Response:", response.data);

      // Handle response nesting
     const apiResponse = response.data;

if (!apiResponse?.status) {
  setError(apiResponse?.message || "Unable to fetch KYC details.");
  return;
}

const profile = apiResponse?.data?.profile;
const kyc = apiResponse?.data?.kyc;
console.log("Profile Data:", profile);
console.log("KYC Data:", kyc);
if (profile) {
  setExistingProfileImage(profile.profilePhoto || "");

  setForm({
    fullName: profile.fullName || "",
    phone: profile.number || "",
    email: profile.email || "",
    dob: profile.dob ? profile.dob.slice(0, 10) : "",
    gender: profile.gender
      ? profile.gender.charAt(0).toUpperCase() +
        profile.gender.slice(1).toLowerCase()
      : "",
    user_type: (profile.user_type || "").toLowerCase(),
  });

  console.log("PROFILE USER TYPE:", profile.user_type);
}
console.log("Form Data:", form,profile);
if (kyc) {
  setSelectedDocument(kyc.documentType || "");
  setDocumentNumber(kyc.documentNumber || "");
  setExistingFrontImage(kyc.documentFront || "");
  setExistingBackImage(kyc.documentBack || "");
  setKycStatus(kyc.kyc_status || "");
}
    } catch (err) {
      console.log("KYC GET ERROR:", {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load KYC details."
      );
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  // Select document type
  const selectDocument = (item) => {
    if (item !== selectedDocument) {
      setSelectedDocument(item);
      setDocumentNumber("");

      // Clear previous selected images
      setFrontImage(null);
      setBackImage(null);

      // Clear previous document images
      setExistingFrontImage("");
      setExistingBackImage("");
    }

    setDropdownVisible(false);
  };

  // Select profile/document image from gallery
  const selectImage = async (side) => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        quality: 0.8,
        selectionLimit: 1,
      });

      if (result.didCancel) return;

      if (result.errorCode) {
        Alert.alert(
          "Image Error",
          result.errorMessage || "Unable to open image gallery."
        );
        return;
      }

      const asset = result.assets?.[0];

      if (!asset?.uri) {
        Alert.alert("Error", "Image URI not found.");
        return;
      }

      const mimeType = (asset.type || "image/jpeg").toLowerCase();
      const fileName = asset.fileName || `kyc_${side}_${Date.now()}.jpg`;
      const extension = fileName.split(".").pop()?.toLowerCase();

      const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
      const allowedExtensions = ["jpg", "jpeg", "png"];

      if (
        !allowedTypes.includes(mimeType) &&
        !allowedExtensions.includes(extension)
      ) {
        Alert.alert("Invalid File", "Only JPG, JPEG and PNG images are allowed.");
        return;
      }

      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert("File Too Large", "Image size must be 5MB or less.");
        return;
      }

      const image = {
        uri: asset.uri,
        name: fileName,
        type: allowedTypes.includes(mimeType)
          ? mimeType
          : extension === "png"
          ? "image/png"
          : "image/jpeg",
        size: asset.fileSize || 0,
      };

      if (side === "profile") {
        setProfileImage(image);
      } else if (side === "front") {
        setFrontImage(image);
      } else if (side === "back") {
        setBackImage(image);
      }
    } catch (pickerError) {
      console.log("Image Picker Error:", pickerError);
      Alert.alert("Error", "Unable to select image.");
    }
  };

  const removeImage = (side) => {
    if (side === "profile") setProfileImage(null);
    if (side === "front") setFrontImage(null);
    if (side === "back") setBackImage(null);
  };

  // Submit KYC
 

const handleSubmit = async () => {
  setError("");
  setSuccessMessage("");
  setFieldErrors({});

  // Personal information validation
  if (
    !form.fullName.trim() ||
    !form.phone.trim() ||
    !form.email.trim() ||
    !form.dob.trim() ||
    !form.gender ||
    !form.user_type
  ) {
    Alert.alert(
      "Required",
      "Please complete all personal information."
    );
    return;
  }

  // Mobile validation
  if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
    setFieldErrors({
      phone: "Enter a valid 10 digit Indian mobile number.",
    });

    Alert.alert(
      "Invalid Mobile",
      "Enter a valid 10 digit mobile number."
    );
    return;
  }

  // Document validationcd
  if (!selectedDocument || !documentNumber.trim()) {
    Alert.alert(
      "Required",
      "Please complete document details."
    );
    return;
  }

  // Check existing or newly selected images


  try {
    setSubmitting(true);

    const credentials = await Keychain.getGenericPassword();

    if (!credentials?.password) {
      Alert.alert(
        "Authentication Error",
        "Please login again."
      );
      return;
    }

    
const formData = new FormData();

// Personal information
formData.append("fullName", form.fullName.trim());
formData.append("phone", form.phone.trim());
formData.append("email", form.email.trim());
formData.append("dob", form.dob.trim());
formData.append("gender", form.gender.toLowerCase());
formData.append("user_type", form.user_type.toLowerCase());

// Document information
formData.append("documentType", selectedDocument);
formData.append("documentNumber", documentNumber.trim());

// Optional image upload
const appendImage = (fieldName, image) => {
  if (!image?.uri) {
    console.log(`${fieldName}: Not selected, skipping`);
    return;
  }

  formData.append(fieldName, {
    uri: image.uri,
    name: image.name || `${fieldName}.jpg`,
    type: image.type || "image/jpeg",
  });

  console.log(`${fieldName}: Image attached`);
};

appendImage("profilePhoto", profileImage);
appendImage("documentFront", frontImage);
appendImage("documentBack", backImage);

// Debug FormData fields
console.log("========== FORM DATA ==========");

formData._parts.forEach(([key, value]) => {
  if (value && typeof value === "object") {
    console.log(`Upload field: ${key}`, {
      name: value.name,
      type: value.type,
      uri: value.uri,
    });
  } else {
    console.log(`Form field: ${key}`, value);
  }
});

console.log("========== END FORM DATA ==========");

// API POST
const response = await axios.post(
  `${API_URL}/profile/update-kyc`,
  {
    fullName: form.fullName.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    dob: form.dob.trim(),
    gender: form.gender.toLowerCase(),
    user_type: form.user_type.toLowerCase(),
    documentType: selectedDocument,
    documentNumber: documentNumber.trim(),
  },
  {
    headers: {
      Authorization: `Bearer ${credentials.password}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    timeout: 60000,
  }
);

console.log("JSON API SUCCESS:", response.data);

   
 

    if (
      response.data?.status === false ||
      response.data?.success === false
    ) {
      Alert.alert(
        "KYC Failed",
        response.data?.message || "KYC submission failed."
      );
      return;
    }

    setSuccessMessage(
      response.data?.message ||
        "KYC details updated successfully."
    );

    Alert.alert(
      "Success",
      response.data?.message ||
        "KYC details updated successfully."
    );

    // Clear newly selected images after successful upload
    setProfileImage(null);
    setFrontImage(null);
    setBackImage(null);

    await getkycData(false);

  } catch (error) {
    console.log("========== KYC SUBMIT ERROR ==========");
    console.log("Message:", error.message);
    console.log("Code:", error.code);
    console.log("URL:", error.config?.url);
    console.log("Method:", error.config?.method);
    console.log("Status:", error.response?.status);
    console.log("Response:", error.response?.data);
    console.log("======================================");

    const errorData = error.response?.data;

    if (errorData?.errors) {
      const formattedErrors = {};

      Object.entries(errorData.errors).forEach(
        ([field, messages]) => {
          formattedErrors[field] = Array.isArray(messages)
            ? String(messages[0])
            : String(messages);
        }
      );

      setFieldErrors(formattedErrors);

      Alert.alert(
        "Validation Error",
        Object.values(formattedErrors).join("\n")
      );
    } else {
      Alert.alert(
        "KYC Submission Failed",
        errorData?.message ||
          error.message ||
          "Please try again."
      );
    }
  } finally {
    setSubmitting(false);
  }
};

  // Reusable image upload box with replace/remove actions
  const UploadBox = ({
    label,
    side,
    image,
    existingUrl,
  }) => {
    const imageUri = image?.uri || existingUrl;

    return (
      <View>
        <TouchableOpacity
          style={styles.uploadBox}
          onPress={() => selectImage(side)}
          activeOpacity={0.8}
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.preview}
              resizeMode="cover"
              onError={(e) =>
                console.log(`${label} image error:`, e.nativeEvent)
              }
            />
          ) : (
            <>
              <Icon name="cloud-upload-outline" size={30} color="#777" />
              <Text style={styles.uploadText}>Upload {label}</Text>
            </>
          )}
        </TouchableOpacity>

        {imageUri ? (
          <View style={styles.imageActions}>
            <TouchableOpacity
              style={styles.replaceButton}
              onPress={() => selectImage(side)}
            >
              <Icon name="refresh-outline" size={15} color="#0f3b60" />
              <Text style={styles.actionText}>Replace</Text>
            </TouchableOpacity>

            {image ? (
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeImage(side)}
              >
                <Icon name="trash-outline" size={15} color="#d93025" />
                <Text style={[styles.actionText, { color: "#d93025" }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {image?.name ? (
          <Text style={styles.fileName} numberOfLines={1}>
            {image.name}
          </Text>
        ) : null}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0f3b60" />
          <Text style={styles.loadingText}>
            Loading KYC details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            KYC Verification
          </Text>

          <Text style={styles.headerStatus}>
            KYC Status: {kycStatus || "Not Submitted"}
          </Text>

          <Text style={styles.headerSub}>
            Complete your profile and verify your identity
          </Text>
        </View>

        {error ? (
          <Text style={styles.errorMessage}>{error}</Text>
        ) : null}

        {successMessage ? (
          <Text style={styles.successMessage}>
            {successMessage}
          </Text>
        ) : null}

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Personal Information
          </Text>

          <Text style={styles.label}>Full Name *</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter full name"
            placeholderTextColor="#999"
            value={form.fullName}
            onChangeText={(v) => updateForm("fullName", v)}
          />

          <Text style={styles.label}>Mobile Number *</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter mobile number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={form.phone}
            onChangeText={(v) => updateForm("phone", v)}
            maxLength={10}
          />

          {fieldErrors.phone ? (
            <Text style={styles.fieldError}>
              {fieldErrors.phone}
            </Text>
          ) : null}

          <Text style={styles.label}>Email Address *</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.email}
             editable={false} 
            onChangeText={(v) => updateForm("email", v)}
          />

          <Text style={styles.label}>Date of Birth *</Text>

          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={form.dob}
            onChangeText={(v) => updateForm("dob", v)}
          />
<Text style={styles.label}>User Type *</Text>

<View style={styles.genderRow}>
  {["driver", "user"].map((item) => (
    <TouchableOpacity
      key={item}
      style={[
        styles.genderButton,
        form.user_type === item && styles.genderActive,
      ]}
      onPress={() => updateForm("user_type", item)}
    >
      <Text
        style={[
          styles.genderText,
          form.user_type === item && styles.genderActiveText,
        ]}
      >
        {item.charAt(0).toUpperCase() + item.slice(1)}
      </Text>
    </TouchableOpacity>
  ))}
</View>
          <Text style={styles.label}>Gender *</Text>

          <View style={styles.genderRow}>
            {["Male", "Female", "Other"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.genderButton,
                  form.gender === item && styles.genderActive,
                ]}
                onPress={() => updateForm("gender", item)}
              >
                <Text
                  style={[
                    styles.genderText,
                    form.gender === item &&
                      styles.genderActiveText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Profile Photograph */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Photograph</Text>
          <Text style={styles.label}>Profile Photo *</Text>
          <UploadBox
            label="Profile Photo"
            side="profile"
            image={profileImage}
            existingUrl={existingProfileImage}
          />
          <Text style={styles.imageHint}>
            JPG, JPEG or PNG. Maximum file size: 5MB.
          </Text>
        </View>

        {/* Document Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Upload Document
          </Text>

          <Text style={styles.label}>
            Select Document Type *
          </Text>

          <TouchableOpacity
            style={styles.dropdown}
            activeOpacity={0.7}
            onPress={() => setDropdownVisible(true)}
          >
            <Text
              style={{
                color: selectedDocument ? "#222" : "#999",
                fontSize: 14,
              }}
            >
              {selectedDocument || "Select Document Type"}
            </Text>

            <Icon
              name="chevron-down"
              size={20}
              color="#0f3b60"
            />
          </TouchableOpacity>

          {/* Document Dropdown Modal */}
          <Modal
            visible={dropdownVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setDropdownVisible(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setDropdownVisible(false)}
            >
              <View style={styles.dropdownModal}>
                <Text style={styles.modalTitle}>
                  Select Document
                </Text>

                <FlatList
                  data={documentTypes}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.dropdownItem}
                      onPress={() => selectDocument(item)}
                    >
                      <Text style={styles.dropdownItemText}>
                        {item}
                      </Text>

                      {selectedDocument === item && (
                        <Icon
                          name="checkmark-circle"
                          size={20}
                          color="#159957"
                        />
                      )}
                    </TouchableOpacity>
                  )}
                />
              </View>
            </TouchableOpacity>
          </Modal>

          <Text style={styles.label}>
            Document Number *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter document number"
            placeholderTextColor="#999"
            value={documentNumber}
            onChangeText={setDocumentNumber}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>
            Document Front Side *
          </Text>

          <UploadBox
            label="Front Image"
            side="front"
            image={frontImage}
            existingUrl={existingFrontImage}
          />

          <Text style={styles.label}>
            Document Back Side
            {selectedDocument === "Aadhaar Card" ? " *" : ""}
          </Text>

          <UploadBox
            label="Back Image"
            side="back"
            image={backImage}
            existingUrl={existingBackImage}
          />

          <Text style={styles.imageHint}>
            JPG, JPEG or PNG. Maximum file size: 5MB. Tap Replace to change an image.
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitDisabled,
          ]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.submitText}>
                Submit KYC
              </Text>

              <Icon
                name="arrow-forward"
                size={20}
                color="#fff"
              />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default KycDocuments;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },

  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#0f3b60",
    marginTop: 12,
  },

  header: {
    backgroundColor: "#0f3b60",
    padding: 22,
    paddingVertical: 28,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 23,
    fontWeight: "bold",
  },

  headerStatus: {
    color: "#fff",
    marginTop: 8,
  },

  headerSub: {
    color: "#dce8f1",
    marginTop: 6,
    fontSize: 13,
  },

  errorMessage: {
    color: "#d93025",
    marginHorizontal: 15,
    marginTop: 12,
  },

  successMessage: {
    color: "#159957",
    marginHorizontal: 15,
    marginTop: 12,
  },

  fieldError: {
    color: "#d93025",
    fontSize: 12,
    marginTop: 5,
  },

  section: {
    marginHorizontal: 15,
    marginTop: 20,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 13,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f3b60",
    marginBottom: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginTop: 12,
    marginBottom: 7,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#e0e5eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    color: "#222",
    fontSize: 14,
    backgroundColor: "#fff",
  },

  genderRow: {
    flexDirection: "row",
    gap: 10,
  },

  genderButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#dce2e8",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  genderActive: {
    backgroundColor: "#0f3b60",
    borderColor: "#0f3b60",
  },

  genderText: {
    color: "#555",
  },

  genderActiveText: {
    color: "#fff",
    fontWeight: "bold",
  },

  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: "#e0e5eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 25,
  },

  dropdownModal: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    maxHeight: 400,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f3b60",
    marginBottom: 12,
  },

  dropdownItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dropdownItemText: {
    fontSize: 14,
    color: "#333",
  },

  uploadBox: {
    height: 125,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#9eb2c4",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
    overflow: "hidden",
  },

  uploadText: {
    fontSize: 13,
    color: "#0f3b60",
    fontWeight: "600",
    marginTop: 7,
  },

  preview: {
    width: "100%",
    height: "100%",
  },

  imageActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 7,
    gap: 14,
  },

  replaceButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 5,
  },

  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 5,
  },

  actionText: {
    fontSize: 12,
    color: "#0f3b60",
    fontWeight: "600",
  },

  fileName: {
    fontSize: 11,
    color: "#777",
    marginTop: 4,
  },

  imageHint: {
    fontSize: 11,
    color: "#888",
    marginTop: 7,
  },

  submitButton: {
    backgroundColor: "#0f3b60",
    marginHorizontal: 15,
    marginTop: 22,
    height: 52,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  submitDisabled: {
    opacity: 0.7,
  },

  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
