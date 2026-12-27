import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { COLORS } from "@/constants/brand";
import { fetchHealth, fetchOpenJobs, type PublicJob } from "@/lib/api";
import { MARKETPLACE_PATHS } from "@/lib/config";
import { pickJobOrProfilePhoto, takeJobOrProfilePhoto, type PickedPhoto } from "@/lib/photos";
import { shareJob, shareReferral } from "@/lib/share";

export default function HomeScreen() {
  const [liveTradies, setLiveTradies] = useState<number | null>(null);
  const [openJobs, setOpenJobs] = useState<PublicJob[]>([]);
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [status, setStatus] = useState("Loading live marketplace counts…");

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchHealth(), fetchOpenJobs()])
      .then(([health, jobs]) => {
        if (!mounted) return;
        setLiveTradies(health.counts?.live?.tradies ?? null);
        setOpenJobs(jobs.slice(0, 5));
        setStatus(
          health.status === "ok"
            ? "Live marketplace connected."
            : "Marketplace is reachable. Some live counts may still be catching up.",
        );
      })
      .catch(() => {
        if (!mounted) return;
        setStatus("Could not reach ubertradies.site. Native tools on this device still work.");
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Screen
      title="Home / Post Job"
      lead="Post lawful work, review live public jobs, capture photos, and share the marketplace. Job settlements stay off-platform.">
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Marketplace snapshot</Text>
        <Text style={styles.cardBody}>{status}</Text>
        <Text style={styles.metric}>Listed providers: {liveTradies ?? "—"}</Text>
        <Text style={styles.metric}>Public open jobs: {openJobs.length}</Text>
      </View>

      <PrimaryButton label="Post a job" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.postJob } })} />
      <PrimaryButton
        tone="ghost"
        label="Open customer dashboard"
        onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.dashboard } })}
      />
      <PrimaryButton tone="orange" label="Share Uber Tradies" onPress={() => void shareReferral()} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Job photos</Text>
        <Text style={styles.cardBody}>
          Capture or pick a photo with the native camera and library. Attach it on the job form after you open Post a job.
        </Text>
        <PrimaryButton
          label="Take a job photo"
          onPress={() => {
            void takeJobOrProfilePhoto().then((next) => next && setPhoto(next));
          }}
        />
        <PrimaryButton
          tone="ghost"
          label="Choose from photo library"
          onPress={() => {
            void pickJobOrProfilePhoto().then((next) => next && setPhoto(next));
          }}
        />
        {photo ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Latest public jobs</Text>
        {openJobs.length === 0 ? (
          <Text style={styles.cardBody}>No public open jobs are listed right now, or the live feed is unavailable.</Text>
        ) : (
          openJobs.map((job) => (
            <View key={job.id} style={styles.job}>
              <Text style={styles.jobTitle}>{job.title || "Open job"}</Text>
              <Text style={styles.cardBody}>
                {[job.trade, job.suburb, job.region, job.country].filter(Boolean).join(" · ") || "Location on the job page"}
              </Text>
              <PrimaryButton
                tone="ghost"
                label="Open job"
                onPress={() => router.push({ pathname: "/browse", params: { path: `/jobs/${job.id}` } })}
              />
              <PrimaryButton tone="ghost" label="Share job" onPress={() => void shareJob(job.id, job.title || "Open job")} />
            </View>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  cardBody: { color: COLORS.muted, lineHeight: 21 },
  metric: { color: COLORS.ink, fontWeight: "700" },
  photo: { width: "100%", height: 180, borderRadius: 12, backgroundColor: COLORS.line },
  job: { gap: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.line },
  jobTitle: { fontWeight: "800", color: COLORS.ink, fontSize: 16 },
});
