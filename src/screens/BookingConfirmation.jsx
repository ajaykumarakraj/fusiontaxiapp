
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BookingConfirmation = ({ navigation, route }) => {
  const booking = route?.params?.bookingData || {};

  // Actual API response fields
  const bookingId = booking?.booking_reference || 'N/A';
  const pickup = booking?.pickup_stop?.address || 'N/A';
  const drop = booking?.dropoff_stop?.address || 'N/A';
  const fare = booking?.total_amount || '0.00';
  const currency = booking?.currency || 'INR';
  const seats = booking?.seats_requested || 1;
  const status = booking?.status || 'confirmed';

  const rideDate = booking?.ride?.departure_date || '';
  const rideTime = booking?.ride?.departure_time || '';

  const formattedDate = booking?.confirmed_at
    ? new Date(booking.confirmed_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'N/A';

  const formattedTime = booking?.confirmed_at
    ? new Date(booking.confirmed_at).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'N/A';

  const formatAmount = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
    }).format(Number(amount || 0));

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#F5F7FB" barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Success Section */}
        <View style={styles.successSection}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={55} color="#FFFFFF" />
          </View>

          <Text style={styles.successTitle}>Booking Confirmed!</Text>

          <Text style={styles.successSubtitle}>
            Your ride has been successfully booked.
          </Text>

          <View style={styles.bookingBadge}>
            <Text style={styles.bookingLabel}>BOOKING REFERENCE</Text>
            <Text style={styles.bookingId}>{bookingId}</Text>
          </View>
        </View>

        {/* Booking Status */}
        <View style={styles.statusCard}>
          <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
          <Text style={styles.statusText}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </View>

        {/* Trip Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Trip Details</Text>

          <View style={styles.locationRow}>
            <View style={styles.locationIcons}>
              <Ionicons name="radio-button-on" size={19} color="#16A34A" />
              <View style={styles.dottedLine} />
              <Ionicons name="location" size={21} color="#EF4444" />
            </View>

            <View style={styles.locationContent}>
              <View style={styles.locationItem}>
                <Text style={styles.locationLabel}>PICKUP LOCATION</Text>
                <Text style={styles.locationText}>{pickup}</Text>
              </View>

              <View style={styles.locationItem}>
                <Text style={styles.locationLabel}>DROP LOCATION</Text>
                <Text style={styles.locationText}>{drop}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#64748B" />
              <View>
                <Text style={styles.infoLabel}>Booking Date</Text>
                <Text style={styles.infoValue}>{formattedDate}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={20} color="#64748B" />
              <View>
                <Text style={styles.infoLabel}>Booking Time</Text>
                <Text style={styles.infoValue}>{formattedTime}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Seats Booked</Text>
            <Text style={styles.fareValue}>{seats}</Text>
          </View>
        </View>

        {/* Passenger Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Passenger Details</Text>

          <View style={styles.passengerRow}>
            <Ionicons name="person-circle-outline" size={35} color="#2563EB" />
            <View>
              <Text style={styles.passengerName}>
                {booking?.passenger?.name || 'Passenger'}
              </Text>
              <Text style={styles.passengerPhone}>
                {booking?.passenger?.phone || 'N/A'}
              </Text>
            </View>
          </View>

          {booking?.passenger_note ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>Passenger Note</Text>
              <Text style={styles.noteText}>
                {booking.passenger_note}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Payment Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Summary</Text>

          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Price Per Seat</Text>
            <Text style={styles.fareValue}>
              {formatAmount(booking?.price_per_seat)}
            </Text>
          </View>

          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Subtotal</Text>
            <Text style={styles.fareValue}>
              {formatAmount(booking?.subtotal)}
            </Text>
          </View>

          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Service Fee</Text>
            <Text style={styles.fareValue}>
              {formatAmount(booking?.service_fee)}
            </Text>
          </View>

          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Discount</Text>
            <Text style={styles.fareValue}>
              - {formatAmount(booking?.discount_amount)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.fareRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>
              {formatAmount(fare)}
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {/* <TouchableOpacity
            style={styles.trackButton}
            onPress={() => navigation.navigate('MyBookings')}
          >
            <Ionicons name="car-outline" size={21} color="#FFFFFF" />
            <Text style={styles.trackButtonText}>View My Bookings</Text>
          </TouchableOpacity> */}

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              })
            }
          >
            <Ionicons name="home-outline" size={20} color="#0f3b60" />
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

export default BookingConfirmation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  successSection: {
    alignItems: 'center',
    paddingTop: 35,
    paddingBottom: 20,
  },
  successCircle: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    elevation: 5,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#172554',
  },
  successSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 7,
  },
  bookingBadge: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 12,
    marginTop: 18,
    alignItems: 'center',
    elevation: 2,
  },
  bookingLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '700',
    letterSpacing: 1,
  },
  bookingId: {
    fontSize: 17,
    color: '#2563EB',
    fontWeight: '800',
    marginTop: 4,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 7,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    marginBottom: 15,
  },
  statusText: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 15,
    padding: 18,
    borderRadius: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 20,
  },
  locationRow: {
    flexDirection: 'row',
  },
  locationIcons: {
    alignItems: 'center',
    width: 25,
    marginRight: 12,
  },
  dottedLine: {
    height: 45,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
  },
  locationContent: {
    flex: 1,
  },
  locationItem: {
    marginBottom: 23,
  },
  locationLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 5,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 11,
    color: '#94A3B8',
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginTop: 3,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  fareLabel: {
    color: '#64748B',
    fontSize: 14,
  },
  fareValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172554',
  },
  totalAmount: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0f3b60',
  },
  passengerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passengerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f3b60',
  },
  passengerPhone: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  noteBox: {
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  noteLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f3b60',
    marginBottom: 5,
  },
  noteText: {
    fontSize: 13,
    color: '#334155',
  },
  buttonContainer: {
    padding: 16,
    gap: 12,
    marginBottom: 15,
  },
  trackButton: {
    backgroundColor: '#0f3b60',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  homeButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#0f3b60',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
  },
  homeButtonText: {
    color: '#0f3b60',
    fontSize: 15,
    fontWeight: '700',
  },
});
