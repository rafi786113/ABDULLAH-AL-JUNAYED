package com.noor.islamic.app;

import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

public final class NoorPrayerCalculator {

    private static final String[] ARABIC_HIJRI_MONTHS = {
        "محرم",
        "صفر",
        "ربيع الأول",
        "ربيع الآخر",
        "جمادى الأولى",
        "جمادى الآخرة",
        "رجب",
        "شعبان",
        "رمضان",
        "شوال",
        "ذو القعدة",
        "ذو الحجة"
    };

    private static final String[] BENGALI_HIJRI_MONTHS = {
        "মহররম",
        "সফর",
        "রবিউল আউয়াল",
        "রবিউস সানি",
        "জুমাদাল উলা",
        "জুমাদাস সানি",
        "রজব",
        "শাবান",
        "রমজান",
        "শাওয়াল",
        "জিলকদ",
        "জিলহজ"
    };

    private static final String[] URDU_HIJRI_MONTHS = {
        "محرم",
        "صفر",
        "ربیع الاول",
        "ربیع الثانی",
        "جمادی الاولیٰ",
        "جمادی الثانیہ",
        "رجب",
        "شعبان",
        "رمضان",
        "شوال",
        "ذوالقعدہ",
        "ذوالحجہ"
    };

    private static final String[] ENGLISH_HIJRI_MONTHS = {
        "Muharram",
        "Safar",
        "Rabi al-Awwal",
        "Rabi al-Thani",
        "Jumada al-Ula",
        "Jumada al-Thani",
        "Rajab",
        "Sha'ban",
        "Ramadan",
        "Shawwal",
        "Dhu al-Qi'dah",
        "Dhu al-Hijjah"
    };

    private static final String[] INDONESIAN_HIJRI_MONTHS = {
        "Muharram",
        "Safar",
        "Rabiul Awal",
        "Rabiul Akhir",
        "Jumadil Awal",
        "Jumadil Akhir",
        "Rajab",
        "Sya'ban",
        "Ramadhan",
        "Syawal",
        "Dzulqaidah",
        "Dzulhijjah"
    };

    private static final String[] TURKISH_HIJRI_MONTHS = {
        "Muharrem",
        "Safer",
        "Rebiülevvel",
        "Rebiülahir",
        "Cemaziyelevvel",
        "Cemaziyelahir",
        "Recep",
        "Şaban",
        "Ramazan",
        "Şevval",
        "Zilkade",
        "Zilhicce"
    };

    private static final String[] BANGLA_MONTHS = {
        "বৈশাখ",
        "জ্যৈষ্ঠ",
        "আষাঢ়",
        "শ্রাবণ",
        "ভাদ্র",
        "আশ্বিন",
        "কার্তিক",
        "অগ্রহায়ণ",
        "পৌষ",
        "মাঘ",
        "ফাল্গুন",
        "চৈত্র"
    };

    private static final char[] ARABIC_INDIC_DIGITS = {'٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'};
    private static final char[] EXTENDED_ARABIC_INDIC_DIGITS = {'۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'};
    private static final char[] BANGLA_DIGITS = {'০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'};

    public static final class WidgetSnapshot {
        public final String timeZoneId;
        public final String locationName;
        public final String hijriArabic;
        public final String banglaDate;
        public final String iftarTime;
        public final String iftarRemaining;
        public final String sahriTime;
        public final String sahriRemaining;
        public final boolean isNextIftar;
        public final String upcomingLabel;
        public final String upcomingRemaining;
        public final String currentPrayerLabel;
        public final String currentPrayerAccentHex;
        public final String currentPrayerRemaining;

        public WidgetSnapshot(
            String timeZoneId,
            String locationName,
            String hijriArabic,
            String banglaDate,
            String iftarTime,
            String iftarRemaining,
            String sahriTime,
            String sahriRemaining,
            boolean isNextIftar,
            String upcomingLabel,
            String upcomingRemaining,
            String currentPrayerLabel,
            String currentPrayerAccentHex,
            String currentPrayerRemaining
        ) {
            this.timeZoneId = timeZoneId;
            this.locationName = locationName;
            this.hijriArabic = hijriArabic;
            this.banglaDate = banglaDate;
            this.iftarTime = iftarTime;
            this.iftarRemaining = iftarRemaining;
            this.sahriTime = sahriTime;
            this.sahriRemaining = sahriRemaining;
            this.isNextIftar = isNextIftar;
            this.upcomingLabel = upcomingLabel;
            this.upcomingRemaining = upcomingRemaining;
            this.currentPrayerLabel = currentPrayerLabel;
            this.currentPrayerAccentHex = currentPrayerAccentHex;
            this.currentPrayerRemaining = currentPrayerRemaining;
        }
    }

    private NoorPrayerCalculator() {}

    public static WidgetSnapshot computeSnapshot(double lat, double lon, String locationName) {
        return computeSnapshot(lat, lon, locationName, "");
    }

    public static WidgetSnapshot computeSnapshot(double lat, double lon, String locationName, String countryName) {
        long nowMs = System.currentTimeMillis();
        String tzId = resolveTargetTimeZoneId(lat, lon, null, Double.NaN, nowMs);
        TimeZone targetTz = TimeZone.getTimeZone(tzId);
        double effectiveOffsetHours = targetTz.getOffset(nowMs) / 3600000.0;

        Calendar todayCal = Calendar.getInstance(targetTz);
        todayCal.setTimeInMillis(nowMs);

        Calendar tomorrowCal = (Calendar) todayCal.clone();
        tomorrowCal.add(Calendar.DAY_OF_YEAR, 1);

        int[] todayTimes = calculateAllPrayerMinutes(lat, lon, todayCal, effectiveOffsetHours);
        int[] tomorrowTimes = calculateAllPrayerMinutes(lat, lon, tomorrowCal, effectiveOffsetHours);

        int nowMinutes = todayCal.get(Calendar.HOUR_OF_DAY) * 60 + todayCal.get(Calendar.MINUTE);

        int todaySahriMin = todayTimes[0];
        int todayIftarMin = todayTimes[4];
        int tomorrowSahriMin = tomorrowTimes[0];
        int tomorrowIftarMin = tomorrowTimes[4];

        int displayIftarMin;
        int iftarRemMin;
        if (nowMinutes < todayIftarMin) {
            displayIftarMin = todayIftarMin;
            iftarRemMin = todayIftarMin - nowMinutes;
        } else {
            displayIftarMin = tomorrowIftarMin;
            iftarRemMin = (1440 - nowMinutes) + tomorrowIftarMin;
        }

        int displaySahriMin;
        int sahriRemMin;
        if (nowMinutes < todaySahriMin) {
            displaySahriMin = todaySahriMin;
            sahriRemMin = todaySahriMin - nowMinutes;
        } else {
            displaySahriMin = tomorrowSahriMin;
            sahriRemMin = (1440 - nowMinutes) + tomorrowSahriMin;
        }

        String hijri = getArabicHijriDate(todayCal, lat, lon, countryName);
        String bangla = getBanglaDate(todayCal);
        String cleanCity = (locationName == null || locationName.trim().isEmpty()) ? "Khulna" : locationName.trim();

        boolean isNextIftar = iftarRemMin <= sahriRemMin;
        String upcomingLabel = isNextIftar ? "IFTAR · ইফতার" : "SAHRI · সাহরি";
        String upcomingRemaining = formatRemaining(isNextIftar ? iftarRemMin : sahriRemMin);

        // Compute current active prayer window in Fajr-to-Fajr cycle
        int fajrMin = todayTimes[0];
        int sunriseMin = todayTimes[1];
        int dhuhrMin = todayTimes[2];
        int asrMin = todayTimes[3];
        int maghribMin = todayTimes[4];
        int ishaMin = todayTimes[5];

        int fajrCycle = fajrMin;
        int sunriseCycle = Math.max(fajrCycle + 1, sunriseMin < fajrMin ? sunriseMin + 1440 : sunriseMin);
        int dhuhrCycle = Math.max(sunriseCycle + 1, dhuhrMin < fajrMin ? dhuhrMin + 1440 : dhuhrMin);
        int asrCycle = Math.max(dhuhrCycle + 1, asrMin < fajrMin ? asrMin + 1440 : asrMin);
        int maghribCycle = Math.max(asrCycle + 1, maghribMin < fajrMin ? maghribMin + 1440 : maghribMin);
        int ishaCycle = Math.max(maghribCycle + 1, ishaMin < fajrMin ? ishaMin + 1440 : ishaMin);
        int nextFajrCycle = fajrMin + 1440;

        int cycleNow = nowMinutes < fajrCycle ? nowMinutes + 1440 : nowMinutes;
        String currentPrayerLabel;
        String currentPrayerAccentHex;
        int currentPrayerRemMin;
        if (cycleNow < sunriseCycle) {
            currentPrayerLabel = "FAJR · ফজর";
            currentPrayerAccentHex = "#67E8F9";
            currentPrayerRemMin = sunriseCycle - cycleNow;
        } else if (cycleNow < dhuhrCycle) {
            currentPrayerLabel = "DUHA · চাশত";
            currentPrayerAccentHex = "#9ADBC8";
            currentPrayerRemMin = dhuhrCycle - cycleNow;
        } else if (cycleNow < asrCycle) {
            currentPrayerLabel = "DHUHR · যোহর";
            currentPrayerAccentHex = "#FDE68A";
            currentPrayerRemMin = asrCycle - cycleNow;
        } else if (cycleNow < maghribCycle) {
            currentPrayerLabel = "ASR · আসর";
            currentPrayerAccentHex = "#FDBA74";
            currentPrayerRemMin = maghribCycle - cycleNow;
        } else if (cycleNow < ishaCycle) {
            currentPrayerLabel = "MAGHRIB · মাগরিব";
            currentPrayerAccentHex = "#FB7185";
            currentPrayerRemMin = ishaCycle - cycleNow;
        } else {
            currentPrayerLabel = "ISHA · ইশা";
            currentPrayerAccentHex = "#A5B4FC";
            currentPrayerRemMin = Math.max(0, nextFajrCycle - cycleNow);
        }

        return new WidgetSnapshot(
            tzId,
            cleanCity,
            hijri,
            bangla,
            formatMinutes12h(displayIftarMin),
            formatRemaining(iftarRemMin),
            formatMinutes12h(displaySahriMin),
            formatRemaining(sahriRemMin),
            isNextIftar,
            upcomingLabel,
            upcomingRemaining,
            currentPrayerLabel,
            currentPrayerAccentHex,
            formatRemaining(currentPrayerRemMin)
        );
    }

    public static String resolveTargetTimeZoneId(
        double lat,
        double lon,
        String ianaTimezone,
        double customOffsetHours,
        long referenceEpochMs
    ) {
        if (!Double.isNaN(customOffsetHours) && !Double.isInfinite(customOffsetHours)) {
            return formatGmtZoneId(customOffsetHours);
        }
        if (ianaTimezone != null && !ianaTimezone.trim().isEmpty()) {
            String trimmed = ianaTimezone.trim();
            TimeZone tz = TimeZone.getTimeZone(trimmed);
            if (tz != null && (tz.getID().equalsIgnoreCase(trimmed)
                || "UTC".equalsIgnoreCase(trimmed)
                || "GMT".equalsIgnoreCase(trimmed))) {
                return tz.getID();
            }
        }
        if (lat >= 20.5 && lat <= 26.75 && lon >= 88.0 && lon <= 92.75) {
            return "Asia/Dhaka";
        }
        TimeZone deviceTz = TimeZone.getDefault();
        double deviceOffsetHours = deviceTz.getOffset(referenceEpochMs) / 3600000.0;
        double estimatedSolarOffset = Math.round(lon / 15.0);
        if (Math.abs(deviceOffsetHours - estimatedSolarOffset) > 2.5) {
            return formatGmtZoneId(estimatedSolarOffset);
        }
        return deviceTz.getID();
    }

    private static String formatGmtZoneId(double offsetHours) {
        int totalMinutes = (int) Math.round(offsetHours * 60.0);
        char sign = totalMinutes >= 0 ? '+' : '-';
        int absMin = Math.abs(totalMinutes);
        int hh = absMin / 60;
        int mm = absMin % 60;
        return String.format(Locale.US, "GMT%c%02d:%02d", sign, hh, mm);
    }

    private static int[] calculateAllPrayerMinutes(double lat, double lon, Calendar cal, double timezoneOffsetHours) {
        return calculatePrayerTimesMinutes(lat, lon, cal, timezoneOffsetHours, 18.0, 17.5, 0, true);
    }

    /**
     * Computes [fajr, sunrise, dhuhr, asr, maghrib, isha] in minutes from local midnight (0..1439).
     * Mirrors src/utils/islamicCalculations.ts astronomical formulas 1:1.
     */
    public static int[] calculatePrayerTimesMinutes(
        double lat,
        double lon,
        Calendar cal,
        double timezoneOffsetHours,
        double fajrAngle,
        double ishaAngle,
        int ishaIntervalMinutes,
        boolean hanafiAsr
    ) {
        int dayOfYear = cal.get(Calendar.DAY_OF_YEAR);
        double bRad = ((360.0 / 365.0) * (dayOfYear - 81)) * Math.PI / 180.0;
        double eot = 9.87 * Math.sin(2.0 * bRad) - 7.53 * Math.cos(bRad) - 1.5 * Math.sin(bRad);
        double declination = 23.45 * Math.sin(bRad);

        double latRad = Math.toRadians(lat);
        double decRad = Math.toRadians(declination);

        double solarNoonUtc = 12.0 - (lon / 15.0) - (eot / 60.0);
        double dhuhrHours = solarNoonUtc + timezoneOffsetHours;

        double rawSunriseSunsetHA = computeHourAngle(-0.833, latRad, decRad);
        double sunriseSunsetHA = Double.isNaN(rawSunriseSunsetHA) ? 6.0 : rawSunriseSunsetHA;
        double sunriseHours = dhuhrHours - sunriseSunsetHA;
        double sunsetHours = dhuhrHours + sunriseSunsetHA;
        double nightDuration = Math.max(0.0, 24.0 - 2.0 * sunriseSunsetHA);

        double fajrHA = computeHourAngle(-fajrAngle, latRad, decRad);
        double fajrHours = Double.isNaN(fajrHA)
            ? sunriseHours - (fajrAngle / 60.0) * nightDuration
            : dhuhrHours - fajrHA;

        double ishaHours;
        if (ishaIntervalMinutes > 0) {
            ishaHours = sunsetHours + (ishaIntervalMinutes / 60.0);
        } else {
            double ishaHA = computeHourAngle(-ishaAngle, latRad, decRad);
            ishaHours = Double.isNaN(ishaHA)
                ? sunsetHours + (ishaAngle / 60.0) * nightDuration
                : dhuhrHours + ishaHA;
        }

        double shadowFactor = hanafiAsr ? 2.0 : 1.0;
        double asrAltitude = Math.toDegrees(Math.atan(1.0 / (shadowFactor + Math.tan(Math.abs(latRad - decRad)))));
        double rawAsrHA = computeHourAngle(asrAltitude, latRad, decRad);
        double asrHA = Double.isNaN(rawAsrHA) ? sunriseSunsetHA * 0.5 : rawAsrHA;
        double asrHours = dhuhrHours + asrHA;

        return new int[]{
            normalizeMinutes((int) Math.round(fajrHours * 60.0)),
            normalizeMinutes((int) Math.round(sunriseHours * 60.0)),
            normalizeMinutes((int) Math.round(dhuhrHours * 60.0)),
            normalizeMinutes((int) Math.round(asrHours * 60.0)),
            normalizeMinutes((int) Math.round(sunsetHours * 60.0)),
            normalizeMinutes((int) Math.round(ishaHours * 60.0))
        };
    }

    private static double computeHourAngle(double angleDeg, double latRad, double decRad) {
        double angleRad = Math.toRadians(angleDeg);
        double cosHA = (Math.sin(angleRad) - Math.sin(latRad) * Math.sin(decRad))
            / (Math.cos(latRad) * Math.cos(decRad));
        if (cosHA > 1.0 || cosHA < -1.0) {
            return Double.NaN;
        }
        return Math.toDegrees(Math.acos(cosHA)) / 15.0;
    }

    private static int normalizeMinutes(int minutes) {
        int m = minutes % 1440;
        return m < 0 ? m + 1440 : m;
    }

    public static String formatMinutes12h(int normalizedMinutes) {
        int safe = normalizeMinutes(normalizedMinutes);
        int h = safe / 60;
        int m = safe % 60;
        String ampm = h >= 12 ? "PM" : "AM";
        int displayH = (h % 12 == 0) ? 12 : (h % 12);
        return String.format(Locale.US, "%d:%02d %s", displayH, m, ampm);
    }

    private static String formatRemaining(int remainingMinutes) {
        int safe = Math.max(0, remainingMinutes);
        int h = safe / 60;
        int m = safe % 60;
        if (h > 0) {
            return String.format(Locale.US, "%dh %dm left", h, m);
        }
        return String.format(Locale.US, "%dm left", m);
    }

    public static String getArabicHijriDate(Calendar cal) {
        return getArabicHijriDate(cal, 22.8456, 89.5403, "");
    }

    public static String getArabicHijriDate(Calendar cal, double lat, double lon, String countryName) {
        Calendar utcNoon = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utcNoon.set(
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH),
            cal.get(Calendar.DAY_OF_MONTH),
            12,
            0,
            0
        );
        utcNoon.set(Calendar.MILLISECOND, 0);
        long targetUtcNoonMs = utcNoon.getTimeInMillis();

        boolean useUmmAlQura = isUmmAlQuraZone(lat, lon, countryName);
        int[] parts = useUmmAlQura
            ? getTabularHijriPartsUtc(targetUtcNoonMs)
            : getLocationSightingHijriParts(targetUtcNoonMs, lat, lon);

        int hijriDay = parts[0];
        int monthIdx = Math.max(0, Math.min(11, parts[1] - 1));
        int hijriYear = parts[2];
        String locLang = resolveLocationHijriLanguage(lat, lon, countryName);

        if ("bn".equals(locLang)) {
            return toBanglaDigits(hijriDay) + " " + BENGALI_HIJRI_MONTHS[monthIdx] + " " + toBanglaDigits(hijriYear) + " হিজরি";
        }
        if ("ur".equals(locLang)) {
            return toExtendedArabicIndicDigits(hijriDay) + " " + URDU_HIJRI_MONTHS[monthIdx] + " " + toExtendedArabicIndicDigits(hijriYear) + " ھ";
        }
        if ("ar".equals(locLang)) {
            return toArabicIndicDigits(hijriDay) + " " + ARABIC_HIJRI_MONTHS[monthIdx] + " " + toArabicIndicDigits(hijriYear) + " هـ";
        }
        if ("id".equals(locLang)) {
            return hijriDay + " " + INDONESIAN_HIJRI_MONTHS[monthIdx] + " " + hijriYear + " H";
        }
        if ("tr".equals(locLang)) {
            return hijriDay + " " + TURKISH_HIJRI_MONTHS[monthIdx] + " " + hijriYear + " H";
        }
        return hijriDay + " " + ENGLISH_HIJRI_MONTHS[monthIdx] + " " + hijriYear + " AH";
    }

    private static String resolveLocationHijriLanguage(double lat, double lon, String countryName) {
        String country = countryName == null ? "" : countryName.trim().toLowerCase(Locale.ENGLISH);
        if (!country.isEmpty()) {
            if (country.contains("bangladesh") || country.contains("বাংলাদেশ")) return "bn";
            if (country.contains("pakistan") || country.contains("پاکستان")) return "ur";
            if (country.contains("saudi") || country.contains("united arab emirates") || country.equals("uae")
                || country.contains("qatar") || country.contains("kuwait") || country.contains("bahrain")
                || country.contains("oman") || country.contains("yemen") || country.contains("jordan")
                || country.contains("palestine") || country.contains("iraq") || country.contains("syria")
                || country.contains("lebanon") || country.contains("egypt") || country.contains("morocco")
                || country.contains("algeria") || country.contains("tunisia") || country.contains("libya")
                || country.contains("sudan")) {
                return "ar";
            }
            if (country.contains("indonesia") || country.contains("brunei") || country.contains("malaysia")) return "id";
            if (country.contains("turkey") || country.contains("türkiye")) return "tr";
            return "en";
        }
        if (lat >= 20.6 && lat <= 26.7 && lon >= 88.0 && lon <= 92.7) return "bn";
        if (lat >= 23.6 && lat <= 37.1 && lon >= 60.8 && lon <= 74.8) return "ur";
        if ((lat >= 12.5 && lat <= 33.5 && lon >= 34.4 && lon <= 60.0)
            || (lat >= 22.0 && lat <= 31.8 && lon >= 24.7 && lon < 34.4)) {
            return "ar";
        }
        if (lat >= 35.8 && lat <= 42.1 && lon >= 26.0 && lon <= 44.8) return "tr";
        if (lat >= -11.0 && lat <= 7.4 && lon >= 95.0 && lon <= 141.0) return "id";
        return "en";
    }

    private static boolean isUmmAlQuraZone(double lat, double lon, String countryName) {
        String country = countryName == null ? "" : countryName.trim().toLowerCase(Locale.ENGLISH);
        if (!country.isEmpty()) {
            if (country.contains("saudi") || country.contains("united arab emirates") || country.equals("uae")
                || country.contains("qatar") || country.contains("kuwait") || country.contains("bahrain")
                || country.contains("yemen") || country.contains("jordan") || country.contains("palestine")
                || country.contains("iraq") || country.contains("turkey") || country.contains("türkiye")) {
                return true;
            }
            if (country.contains("bangladesh") || country.contains("india") || country.contains("pakistan")
                || country.contains("nigeria") || country.contains("united states") || country.equals("usa")
                || country.contains("united kingdom") || country.contains("malaysia") || country.contains("indonesia")
                || country.contains("oman") || country.contains("morocco") || country.contains("egypt")) {
                return false;
            }
        }
        boolean inOman = lat >= 16.5 && lat <= 26.4 && lon >= 52.0 && lon <= 60.0;
        boolean inSaudiCore = lat >= 16.0 && lat <= 32.5 && lon >= 34.4 && lon <= 56.0;
        return inSaudiCore && !inOman;
    }

    private static int[] getTabularHijriPartsUtc(long utcNoonMs) {
        Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        cal.setTimeInMillis(utcNoonMs);
        int day = cal.get(Calendar.DAY_OF_MONTH);
        int month = cal.get(Calendar.MONTH);
        int year = cal.get(Calendar.YEAR);

        int m = month + 1;
        int y = year;
        if (m < 3) {
            y -= 1;
            m += 12;
        }

        int a = (int) Math.floor(y / 100.0);
        int b = 2 - a + (int) Math.floor(a / 4.0);
        long jd = (long) Math.floor(365.25 * (y + 4716))
            + (long) Math.floor(30.6001 * (m + 1))
            + day + b - 1524L;

        double iyear = 10631.0 / 30.0;
        long epochastro = 1948084L;
        double shift1 = 8.01 / 60.0;

        double z = jd - epochastro;
        long cyc = (long) Math.floor(z / 10631.0);
        z = z - 10631.0 * cyc;
        long j = (long) Math.floor((z - shift1) / iyear);
        int hijriYear = (int) (30L * cyc + j);
        z = z - Math.floor(j * iyear + shift1);
        int hijriMonth = (int) Math.floor((z + 28.5001) / 29.5);
        if (hijriMonth == 13) hijriMonth = 12;
        int hijriDay = Math.max(1, (int) (z - Math.floor(29.5001 * hijriMonth - 29.0)));
        return new int[]{hijriDay, Math.max(1, Math.min(12, hijriMonth)), hijriYear};
    }

    private static double computeOdehVisibilityAtSunset(long utcNoonMs, double latDeg, double lonDeg) {
        double safeLat = Math.max(-60.0, Math.min(60.0, latDeg));
        Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        cal.setTimeInMillis(utcNoonMs);
        int year = cal.get(Calendar.YEAR);
        int month = cal.get(Calendar.MONTH) + 1;
        int day = cal.get(Calendar.DAY_OF_MONTH);
        int doy = cal.get(Calendar.DAY_OF_YEAR);

        double bRad = ((360.0 / 365.0) * (doy - 81)) * Math.PI / 180.0;
        double eot = 9.87 * Math.sin(2.0 * bRad) - 7.53 * Math.cos(bRad) - 1.5 * Math.sin(bRad);
        double dec = 23.45 * Math.sin(bRad);
        double solarNoonUtc = 12.0 - (lonDeg / 15.0) - (eot / 60.0);
        double cosSunsetHa = (Math.sin(Math.toRadians(-0.833)) - Math.sin(Math.toRadians(safeLat)) * Math.sin(Math.toRadians(dec)))
            / (Math.cos(Math.toRadians(safeLat)) * Math.cos(Math.toRadians(dec)));
        double sunsetHa = (cosSunsetHa > 1.0 || cosSunsetHa < -1.0) ? 6.0 : (Math.toDegrees(Math.acos(cosSunsetHa)) / 15.0);
        double sunsetUtc = solarNoonUtc + sunsetHa;

        int y = year;
        int m = month;
        if (m <= 2) {
            y -= 1;
            m += 12;
        }
        int A = y / 100;
        int B = 2 - A + (A / 4);
        double jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + (sunsetUtc / 24.0) + B - 1524.5;
        double T = (jd - 2451545.0) / 36525.0;
        double rad = Math.PI / 180.0;

        double L0 = (280.46646 + 36000.76983 * T) % 360.0;
        double M = (357.52911 + 35999.05029 * T) % 360.0;
        double C = (1.914602 - 0.004817 * T) * Math.sin(M * rad) + 0.019993 * Math.sin(2.0 * M * rad);
        double sunLon = (L0 + C) % 360.0;
        double eps = 23.439291 - 0.0130042 * T;
        double sunRa = Math.atan2(Math.cos(eps * rad) * Math.sin(sunLon * rad), Math.cos(sunLon * rad));
        double sunDec = Math.asin(Math.sin(eps * rad) * Math.sin(sunLon * rad));

        double Lp = (218.3164477 + 481267.88123421 * T) % 360.0;
        double D = (297.8501921 + 445267.1114034 * T) % 360.0;
        double Mp = (134.9633964 + 477198.8675055 * T) % 360.0;
        double F = (93.272095 + 483202.0175233 * T) % 360.0;

        double dLon = 6.288774 * Math.sin(Mp * rad)
            + 1.274027 * Math.sin((2.0 * D - Mp) * rad)
            + 0.658314 * Math.sin(2.0 * D * rad)
            + 0.213618 * Math.sin(2.0 * Mp * rad)
            - 0.185116 * Math.sin(M * rad)
            - 0.114332 * Math.sin(2.0 * F * rad);
        double dLat = 5.128122 * Math.sin(F * rad)
            + 0.280602 * Math.sin((Mp + F) * rad)
            + 0.277693 * Math.sin((Mp - F) * rad)
            + 0.173237 * Math.sin((2.0 * D - F) * rad);

        double moonLon = Lp + dLon;
        double moonDistKm = 385000.56 - 20905.355 * Math.cos(Mp * rad) - 3699.111 * Math.cos((2.0 * D - Mp) * rad) - 2955.968 * Math.cos(2.0 * D * rad);

        double ml = moonLon * rad;
        double mb = dLat * rad;
        double e = eps * rad;
        double moonRa = Math.atan2(Math.sin(ml) * Math.cos(e) - Math.tan(mb) * Math.sin(e), Math.cos(ml));
        double moonDec = Math.asin(Math.sin(mb) * Math.cos(e) + Math.cos(mb) * Math.sin(e) * Math.sin(ml));

        double gmst = (280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360.0;
        double lst = (gmst + lonDeg) * rad;
        double phi = safeLat * rad;

        double sunAlt = Math.asin(Math.sin(phi) * Math.sin(sunDec) + Math.cos(phi) * Math.cos(sunDec) * Math.cos(lst - sunRa)) / rad;
        double moonAltGeo = Math.asin(Math.sin(phi) * Math.sin(moonDec) + Math.cos(phi) * Math.cos(moonDec) * Math.cos(lst - moonRa)) / rad;
        double parallax = Math.asin(6378.14 / moonDistKm) / rad;
        double moonAltTopo = moonAltGeo - parallax * Math.cos(moonAltGeo * rad);
        double cosElong = Math.max(-1.0, Math.min(1.0, Math.sin(sunDec) * Math.sin(moonDec) + Math.cos(sunDec) * Math.cos(moonDec) * Math.cos(sunRa - moonRa)));
        double elong = Math.acos(cosElong) / rad;
        double diffLon = (((moonLon - sunLon) % 360.0) + 360.0) % 360.0;
        if (diffLon > 180.0 || elong < 7.0 || moonAltTopo <= 0.0) return -99.0;

        double arcv = moonAltTopo - sunAlt;
        double semiDiamArcmin = 0.27245 * parallax * 60.0;
        double W = semiDiamArcmin * (1.0 - Math.cos(elong * rad));
        return arcv - (-0.1018 * W * W * W + 0.7319 * W * W - 6.3226 * W + 7.1651);
    }

    private static long findNextTabularMonthStart(long fromMs, int[] outMonthYear) {
        long ms = fromMs;
        for (int i = 0; i < 33; i++) {
            int[] info = getTabularHijriPartsUtc(ms);
            if (info[0] == 1) {
                outMonthYear[0] = info[1];
                outMonthYear[1] = info[2];
                return ms;
            }
            ms += 86400000L;
        }
        int[] fallback = getTabularHijriPartsUtc(ms);
        outMonthYear[0] = fallback[1];
        outMonthYear[1] = fallback[2];
        return ms;
    }

    private static int[] getLocationSightingHijriParts(long targetUtcNoonMs, double lat, double lon) {
        int[] my = new int[2];
        long cursorMs = findNextTabularMonthStart(targetUtcNoonMs - 400L * 86400000L, my);
        long[] starts = new long[18];
        int[] months = new int[18];
        int[] years = new int[18];
        int count = 0;
        long prevStart = cursorMs;

        while (cursorMs <= targetUtcNoonMs + 35L * 86400000L && count < 18) {
            int[] info = getTabularHijriPartsUtc(cursorMs);
            double prevV = computeOdehVisibilityAtSunset(cursorMs - 86400000L, lat, lon);
            long candStart = prevV >= 2.0 ? cursorMs : (cursorMs + 86400000L);
            if (count > 0) {
                long diffDays = Math.round((candStart - prevStart) / 86400000.0);
                if (diffDays > 30L) candStart = prevStart + 30L * 86400000L;
                else if (diffDays < 29L) candStart = prevStart + 29L * 86400000L;
            }
            starts[count] = candStart;
            months[count] = info[1];
            years[count] = info[2];
            count++;
            prevStart = candStart;
            cursorMs = findNextTabularMonthStart(cursorMs + 27L * 86400000L, my);
        }

        for (int i = count - 1; i >= 0; i--) {
            if (starts[i] <= targetUtcNoonMs) {
                int day = (int) Math.round((targetUtcNoonMs - starts[i]) / 86400000.0) + 1;
                return new int[]{Math.max(1, Math.min(30, day)), months[i], years[i]};
            }
        }
        return getTabularHijriPartsUtc(targetUtcNoonMs);
    }

    public static String getBanglaDate(Calendar cal) {
        int gYear = cal.get(Calendar.YEAR);
        int gMonth = cal.get(Calendar.MONTH); // 0-based
        int gDay = cal.get(Calendar.DAY_OF_MONTH);

        // Pohela Boishakh is April 14 (month = 3, day = 14)
        boolean beforePohelaBoishakh = (gMonth < 3) || (gMonth == 3 && gDay < 14);
        int banglaYear = beforePohelaBoishakh ? (gYear - 594) : (gYear - 593);
        int startGregYear = beforePohelaBoishakh ? (gYear - 1) : gYear;

        Calendar boishakhStart = (Calendar) cal.clone();
        boishakhStart.set(startGregYear, Calendar.APRIL, 14, 0, 0, 0);
        boishakhStart.set(Calendar.MILLISECOND, 0);

        Calendar currentDay = (Calendar) cal.clone();
        currentDay.set(Calendar.HOUR_OF_DAY, 0);
        currentDay.set(Calendar.MINUTE, 0);
        currentDay.set(Calendar.SECOND, 0);
        currentDay.set(Calendar.MILLISECOND, 0);

        long diffMs = currentDay.getTimeInMillis() - boishakhStart.getTimeInMillis();
        int daysElapsed = (int) Math.round(diffMs / 86400000.0);
        if (daysElapsed < 0) daysElapsed = 0;

        int leapCheckYear = startGregYear + 1;
        boolean isLeapYear = (leapCheckYear % 4 == 0 && leapCheckYear % 100 != 0) || (leapCheckYear % 400 == 0);
        int[] monthLengths = {
            31, // Boishakh
            31, // Joishtho
            31, // Asharh
            31, // Srabon
            31, // Bhadro
            31, // Ashwin
            30, // Kartik
            30, // Ogrohayon
            30, // Poush
            30, // Magh
            isLeapYear ? 30 : 29, // Falgun
            30  // Chaitro
        };

        int monthIdx = 0;
        int remaining = daysElapsed;
        while (monthIdx < 11 && remaining >= monthLengths[monthIdx]) {
            remaining -= monthLengths[monthIdx];
            monthIdx++;
        }
        int banglaDay = remaining + 1;

        return toBanglaDigits(banglaDay)
            + " " + BANGLA_MONTHS[monthIdx]
            + " " + toBanglaDigits(banglaYear) + " বঙ্গাব্দ";
    }

    private static String toArabicIndicDigits(int value) {
        String s = String.valueOf(value);
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') {
                sb.append(ARABIC_INDIC_DIGITS[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static String toExtendedArabicIndicDigits(int value) {
        String s = String.valueOf(value);
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') {
                sb.append(EXTENDED_ARABIC_INDIC_DIGITS[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static String toBanglaDigits(int value) {
        String s = String.valueOf(value);
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') {
                sb.append(BANGLA_DIGITS[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}
