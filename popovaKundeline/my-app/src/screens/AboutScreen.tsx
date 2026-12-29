import {View, StyleSheet, Text, Pressable} from 'react-native';
import { useAuthStore } from '../store/authStore';

export default function About() {
    const user = useAuthStore((s) => s.user);
    const signOut = useAuthStore((s) => s.logout);
    return(
        <View style={styles.container}>
            <Text style={styles.title}>Обо мне</Text>
            <View style={styles.textContainer}>
                <Text style={styles.text}>ФИО: Попова Кундэлинэ</Text>
                <Text style={styles.text}>Группа: Б-ФИИТ-23</Text>

            {user && (
            <View style={styles.authBlock}>
                <Text style={styles.emailLabel}>Вы вошли как:</Text>
                <Text style={styles.emailText}>{user.email}</Text>

                <Pressable style={styles.logoutButton} onPress={signOut}>
                <Text style={styles.logoutText}>Выйти</Text>
                </Pressable>
            </View>
            )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 22,
    },
    textContainer:{
        flex: 1,
        paddingTop:40,
    },
    text:{
        fontSize: 18,
        fontWeight: '600',
        color: '#2c3031',
        textAlign: 'center',
        margin: 8,

    },
    title:{
        fontSize: 28,
        fontWeight: '700',
        color: '#1a1a1a',
        paddingTop: 100,
    },
    authBlock: {
        marginTop: 32,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: '#eeeeee',
        alignItems: 'center',
        width: '100%',
    },
    emailLabel: {
        fontSize: 14,
        color: '#666666',
    },
    emailText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f7378',
        marginTop: 4,
        marginBottom: 20,
    },
    logoutButton: {
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#a32a2a',
    },
    logoutText: {
        color: '#a32a2a',
        fontSize: 16,
        fontWeight: '600',
    },
})