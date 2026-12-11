import React, { useRef } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraOptions, ImageLibraryOptions } from 'react-native-image-picker';
import VectorIcon from '../components/elements/VectorIcon';
import { COLORS, FONTS, FONTSIZE } from './font';
import { vs, wp } from './helper';
import {
  PickedImage,
  pickImageFromCamera,
  pickImageFromGallery,
} from './imagePicker';

export type { PickedImage };

interface ImagePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onImagePicked: (image: PickedImage) => void;
  onRemoveImage?: () => void;
  hasImage?: boolean;
  title?: string;
  cameraOptions?: Partial<CameraOptions>;
  galleryOptions?: Partial<ImageLibraryOptions>;
}

const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  visible,
  onClose,
  onImagePicked,
  onRemoveImage,
  hasImage = false,
  title = 'Upload Photo',
  cameraOptions,
  galleryOptions,
}) => {
  const pendingActionRef = useRef<'camera' | 'gallery' | null>(null);

  const runPickerAction = async (action: 'camera' | 'gallery') => {
    const image =
      action === 'camera'
        ? await pickImageFromCamera(cameraOptions)
        : await pickImageFromGallery(galleryOptions);
    if (image) {
      onImagePicked(image);
    }
  };

  const triggerPicker = (action: 'camera' | 'gallery') => {
    if (Platform.OS === 'ios') {
      pendingActionRef.current = action;
      onClose();
    } else {
      onClose();
      setTimeout(() => {
        runPickerAction(action);
      }, 150);
    }
  };

  const handleModalDismiss = () => {
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    if (action) {
      runPickerAction(action);
    }
  };

  const handleCameraPress = () => {
    triggerPicker('camera');
  };

  const handleGalleryPress = () => {
    triggerPicker('gallery');
  };

  const handleRemovePress = () => {
    onClose();
    onRemoveImage?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      onDismiss={handleModalDismiss}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>

          <TouchableOpacity
            style={styles.optionRow}
            activeOpacity={0.7}
            onPress={handleCameraPress}
          >
            <View style={styles.iconCircle}>
              <VectorIcon
                type="Feather"
                name="camera"
                size={vs(18)}
                color={COLORS.darkText}
              />
            </View>
            <Text style={styles.optionText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionRow}
            activeOpacity={0.7}
            onPress={handleGalleryPress}
          >
            <View style={styles.iconCircle}>
              <VectorIcon
                type="Feather"
                name="image"
                size={vs(18)}
                color={COLORS.darkText}
              />
            </View>
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>

          {hasImage && onRemoveImage ? (
            <TouchableOpacity
              style={styles.optionRow}
              activeOpacity={0.7}
              onPress={handleRemovePress}
            >
              <View style={[styles.iconCircle, styles.removeIconCircle]}>
                <VectorIcon
                  type="Feather"
                  name="trash-2"
                  size={vs(18)}
                  color={COLORS.red}
                />
              </View>
              <Text style={[styles.optionText, styles.removeText]}>
                Remove Photo
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.cancelButton}
            activeOpacity={0.7}
            onPress={onClose}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default ImagePickerModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: vs(20),
    borderTopRightRadius: vs(20),
    paddingHorizontal: wp(6),
    paddingTop: vs(10),
    paddingBottom: vs(24),
  },
  handle: {
    alignSelf: 'center',
    width: wp(10),
    height: vs(4),
    borderRadius: vs(2),
    backgroundColor: COLORS.inputBorder,
    marginBottom: vs(14),
  },
  title: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    marginBottom: vs(12),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vs(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.inputBorder,
  },
  iconCircle: {
    width: vs(38),
    height: vs(38),
    borderRadius: vs(19),
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(3.5),
  },
  removeIconCircle: {
    backgroundColor: '#FEE2E2',
  },
  optionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  removeText: {
    color: COLORS.red,
  },
  cancelButton: {
    marginTop: vs(14),
    paddingVertical: vs(12),
    borderRadius: vs(10),
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
  },
});
