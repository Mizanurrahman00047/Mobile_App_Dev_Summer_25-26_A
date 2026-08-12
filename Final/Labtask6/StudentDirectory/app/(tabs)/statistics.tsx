// app/(tabs)/statistics.tsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatBar from "../../components/stat-bar";
import { useStudents } from "../../context/students-context";

const BAR_COLOURS = ["#0D9488", "#185FA5", "#7C3AED", "#F59E0B", "#EF4444", "#059669"];

export default function Statistics() {
    const { students } = useStudents();

    // Derived value 1: department breakdown.
    const deptStats = useMemo(() => {
        const counts: Record<string, number> = {};

        students.forEach((student) => {
            counts[student.department] = (counts[student.department] ?? 0) + 1;
        });

        return Object.entries(counts)
            .map(([dept, count]) => ({ dept, count }))
            .sort((a, b) => b.count - a.count);
    }, [students]);

    // Derived value 2: top-five skill frequency ranking.
    const topSkills = useMemo(() => {
        const counts: Record<string, number> = {};

        students.forEach((student) => {
            student.skills.forEach((skill) => {
                counts[skill] = (counts[skill] ?? 0) + 1;
            });
        });

        return Object.entries(counts)
            .map(([skill, count]) => ({ skill, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [students]);

    // Graded Feature 1: average skills per student.
    const avgSkills = useMemo(() => {
        if (!students.length) return "0.0";

        const totalSkills = students.reduce((sum, student) => sum + student.skills.length, 0);
        return (totalSkills / students.length).toFixed(1);
    }, [students]);

    // Graded Feature 3: remember the previous student count without causing a re-render.
    const prevCount = useRef(students.length);
    const [countBadge, setCountBadge] = useState("");

    useEffect(() => {
        const diff = students.length - prevCount.current;
        let timer: ReturnType<typeof setTimeout> | undefined;

        if (diff !== 0) {
            setCountBadge(diff > 0 ? `↑ ${diff} added` : `↓ ${Math.abs(diff)} removed`);
            timer = setTimeout(() => setCountBadge(""), 2000);
        }

        // Update the ref after calculating the difference.
        prevCount.current = students.length;

        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [students.length]);

    return (
        <SafeAreaView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryNumber}>{students.length}</Text>
                    <Text style={styles.summaryLabel}>Total Students</Text>
                    {countBadge ? (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{countBadge}</Text>
                        </View>
                    ) : null}
                </View>

                <View style={styles.averageCard}>
                    <Text style={styles.averageNumber}>{avgSkills}</Text>
                    <Text style={styles.averageLabel}>Average Skills Per Student</Text>
                </View>

                <Text style={styles.sectionTitle}>By Department</Text>
                <View style={styles.card}>
                    {deptStats.map(({ dept, count }, index) => (
                        <StatBar
                            key={dept}
                            label={dept}
                            count={count}
                            total={students.length}
                            colour={BAR_COLOURS[index % BAR_COLOURS.length]}
                        />
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Top Skills</Text>
                <View style={styles.card}>
                    {topSkills.map(({ skill, count }, index) => (
                        <View key={skill} style={styles.skillRow}>
                            <Text style={styles.rank}>#{index + 1}</Text>
                            <Text style={styles.skillName}>{skill}</Text>
                            <Text style={styles.skillCount}>
                                {count} student{count !== 1 ? "s" : ""}
                            </Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: "#F0F4F8" },
    content: { padding: 16, paddingBottom: 40 },
    summaryCard: {
        backgroundColor: "#0D1F4E",
        borderRadius: 14,
        padding: 24,
        alignItems: "center",
        marginBottom: 12,
    },
    summaryNumber: { fontSize: 48, fontWeight: "800", color: "#FFFFFF" },
    summaryLabel: { fontSize: 14, color: "#CCFBF1", marginTop: 4 },
    badge: {
        marginTop: 10,
        backgroundColor: "#FFFFFF",
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    badgeText: { fontSize: 12, fontWeight: "700", color: "#0D9488" },
    averageCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 18,
        alignItems: "center",
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    averageNumber: { fontSize: 32, fontWeight: "800", color: "#0D9488" },
    averageLabel: { fontSize: 13, color: "#64748B", marginTop: 4 },
    sectionTitle: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94A3B8",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 4,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    skillRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    rank: { fontSize: 14, fontWeight: "700", color: "#0D9488", width: 32 },
    skillName: { flex: 1, fontSize: 14, color: "#334155" },
    skillCount: { fontSize: 12, color: "#94A3B8" },
});
