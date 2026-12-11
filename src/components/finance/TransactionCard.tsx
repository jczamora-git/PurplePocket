import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Repeat,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { Transaction } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { normalizeTransactionPhotos } from '../../utils/photoAttachments';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';
import { CurrencyText } from './CurrencyText';

export interface TransactionCardProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionCard({ transaction, onPress }: TransactionCardProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const { width: windowWidth } = useWindowDimensions();

  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState(0);
  const [carouselWidth, setCarouselWidth] = useState(280);

  const photos = useMemo(
    () => normalizeTransactionPhotos(transaction),
    [transaction]
  );

  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer';

  const typeMeta = isIncome
    ? {
        icon: ArrowDownLeft,
        color: colors.income,
        bg: colors.incomeSoft,
        sign: 1,
        tone: 'income' as const,
      }
    : isTransfer
    ? {
        icon: Repeat,
        color: colors.transfer,
        bg: colors.transferSoft,
        sign: 0,
        tone: 'transfer' as const,
      }
    : {
        icon: ArrowUpRight,
        color: colors.expense,
        bg: colors.expenseSoft,
        sign: -1,
        tone: 'expense' as const,
      };

  const Icon = typeMeta.icon;
  const displayAmount =
    typeMeta.sign === 0 ? transaction.amount : typeMeta.sign * transaction.amount;

  const handleCarouselLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 40) setCarouselWidth(w);
  };

  const handleCarouselScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (carouselWidth <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / carouselWidth);
    setActiveIndex(Math.max(0, Math.min(photos.length - 1, idx)));
  };

  const handleModalScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (windowWidth <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / windowWidth);
    setModalIndex(Math.max(0, Math.min(photos.length - 1, idx)));
  };

  const openFullscreen = (idx: number) => {
    setModalIndex(idx);
    setPhotoPreviewOpen(true);
  };

  return (
    <AppCard
      variant="outlined"
      padding="md"
      onPress={onPress}
      accessibilityLabel={`${transaction.title}, ${transaction.categoryName}`}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: typeMeta.bg, borderRadius: radii.pill },
          ]}
        >
          <Icon size={17} color={typeMeta.color} />
        </View>
        <View style={[styles.middleCol, { marginHorizontal: spacing.md }]}>
          <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
            {transaction.title}
          </AppText>
          <AppText
            variant="caption"
            tone="muted"
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{ marginTop: 1 }}
          >
            {transaction.categoryName}
            {transaction.subcategoryName ? ` / ${transaction.subcategoryName}` : ''}
          </AppText>
          <AppText
            variant="caption"
            tone="subtle"
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{ marginTop: 1 }}
          >
            {transaction.walletName}
            {transaction.toWalletName ? ` → ${transaction.toWalletName}` : ''} ·{' '}
            {formatDisplayDate(transaction.date, dateFormat)}
          </AppText>
        </View>
        <View style={styles.amountCol}>
          <CurrencyText
            amount={displayAmount}
            showSign={typeMeta.sign !== 0}
            tone={typeMeta.tone}
            variant="bodySemiBold"
          />
        </View>
      </View>

      {transaction.description ? (
        <AppText
          variant="caption"
          tone="muted"
          style={{ marginTop: spacing.sm }}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {transaction.description}
        </AppText>
      ) : null}

      {photos.length === 1 ? (
        <Pressable
          onPress={() => openFullscreen(0)}
          accessibilityRole="button"
          accessibilityLabel={`View attached photo for ${transaction.title}`}
          style={{ marginTop: spacing.sm }}
        >
          <Image
            source={{ uri: photos[0].uri }}
            style={{
              width: '100%',
              height: 180,
              borderRadius: radii.md,
              backgroundColor: colors.surfaceSubtle,
            }}
            resizeMode="cover"
          />
        </Pressable>
      ) : photos.length > 1 ? (
        <View style={{ marginTop: spacing.sm }} onLayout={handleCarouselLayout}>
          <View style={[styles.carouselWrap, { borderRadius: radii.md }]}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleCarouselScroll}
              scrollEventThrottle={16}
            >
              {photos.map((p, idx) => (
                <Pressable
                  key={p.id}
                  onPress={() => openFullscreen(idx)}
                  accessibilityRole="button"
                  accessibilityLabel={`View photo ${idx + 1} of ${photos.length}`}
                  style={{ width: carouselWidth }}
                >
                  <Image
                    source={{ uri: p.uri }}
                    style={{
                      width: carouselWidth,
                      height: 180,
                      backgroundColor: colors.surfaceSubtle,
                    }}
                    resizeMode="cover"
                  />
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.counterPill}>
              <AppText variant="label" style={styles.counterText}>
                {activeIndex + 1}/{photos.length}
              </AppText>
            </View>
          </View>

          <View style={styles.dotsRow}>
            {photos.map((p, idx) => (
              <View
                key={p.id}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      idx === activeIndex ? colors.primary : colors.border,
                    width: idx === activeIndex ? 14 : 6,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      ) : null}

      {photos.length > 0 ? (
        <Modal
          visible={photoPreviewOpen}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setPhotoPreviewOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalTopBar}>
              {photos.length > 1 ? (
                <View style={styles.modalCounter}>
                  <AppText variant="captionMedium" style={styles.counterText}>
                    {modalIndex + 1} / {photos.length}
                  </AppText>
                </View>
              ) : (
                <View />
              )}
              <IconButton
                accessibilityLabel="Close photo preview"
                variant="surface"
                onPress={() => setPhotoPreviewOpen(false)}
                icon={<X size={20} color={colors.textPrimary} />}
              />
            </View>

            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentOffset={{ x: modalIndex * windowWidth, y: 0 }}
              onMomentumScrollEnd={handleModalScroll}
              style={{ flex: 1, width: windowWidth }}
            >
              {photos.map((p) => (
                <View key={p.id} style={[styles.modalSlide, { width: windowWidth }]}>
                  <Image
                    source={{ uri: p.uri }}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        </Modal>
      ) : null}

      {transaction.hasReceipt ? (
        <View style={[styles.footerRow, { marginTop: spacing.sm }]}>
          <View
            style={[
              styles.receiptBadge,
              {
                backgroundColor: colors.accentSoft,
                borderRadius: radii.pill,
                paddingHorizontal: spacing.sm,
                paddingVertical: 3,
              },
            ]}
          >
            <Receipt size={12} color={colors.transfer} />
            <AppText variant="caption" tone="transfer" style={{ marginLeft: 4 }}>
              {transaction.receiptLabel ?? 'Receipt'}
            </AppText>
          </View>
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 36,
    height: 36,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleCol: {
    flex: 1,
    minWidth: 0,
  },
  amountCol: {
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  carouselWrap: {
    overflow: 'hidden',
    position: 'relative',
  },
  counterPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(20, 21, 38, 0.72)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 13, 24, 0.94)',
  },
  modalTopBar: {
    position: 'absolute',
    top: 48,
    left: 20,
    right: 20,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalCounter: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  modalSlide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalImage: {
    width: '100%',
    height: '78%',
  },
});
