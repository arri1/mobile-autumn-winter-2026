
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

type Item = {
    id: string;
    title: string;
};

export default function UseeffectScreen() {
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState<Item[]>([]);

    useEffect(() => {
        const id = setTimeout(() => {
            setItems([
                { id: '1', title: 'Первый пункт' },
                { id: '2', title: 'Второй пункт' },
                { id: '3', title: 'Третий пункт' },
            ]);

            setLoading(false);
        }, 1500);

        return () => clearTimeout(id);
    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#5B9B75" />
                <Text style={styles.hint}>Загрузка...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Список пунктов</Text>

            {items.map((item) => (
                <View key={item.id} style={styles.card}>
                    <Text style={styles.item}>{item.title}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#EAF5EF',
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#426B55',
        textAlign: 'center',
        marginBottom: 24,
    },
    hint: {
        marginTop: 12,
        color: '#789684',
        fontSize: 16,
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
    },
    item: {
        fontSize: 18,
        color: '#315B42',
        fontWeight: '600',
    },
});
