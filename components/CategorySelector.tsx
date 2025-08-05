import { AppColors } from '@/constants/AppColors';
import { Category } from '@/store/slices/categoriesSlice';
import React from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface CategorySelectorProps {
    categories: Category[];
    selectedCategory: number | null;
    onSelectCategory: (categoryId: number) => void;
    title?: string;
    subtitle?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
    categories,
    selectedCategory,
    onSelectCategory,
    title = "Choose Your Interest",
    subtitle = "Select a category to get personalized content"
}) => {
    const renderCategoryItem = ({ item }: { item: Category }) => (
        <TouchableOpacity
            style={[
                styles.categoryCard,
                selectedCategory === item.id && styles.selectedCard
            ]}
            onPress={() => onSelectCategory(item.id)}
        >
            <Image source={{ uri: item.image }} style={styles.categoryImage} />
            <View style={styles.categoryOverlay}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <Text style={styles.categoryPrice}>{item.price} MMK</Text>
            </View>
            {selectedCategory === item.id && (
                <View style={styles.selectedIndicator}>
                    <Text style={styles.checkmark}>✓</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <FlatList
                data={categories}
                renderItem={renderCategoryItem}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={styles.row}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        color: AppColors.text.primary,
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        color: AppColors.text.secondary,
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 22,
    },
    listContainer: {
        paddingBottom: 20,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    categoryCard: {
        width: '48%',
        height: 120,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: AppColors.shadow,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    selectedCard: {
        borderWidth: 3,
        borderColor: AppColors.primary,
    },
    categoryImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    categoryOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 12,
    },
    categoryName: {
        color: AppColors.text.white,
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    categoryPrice: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 2,
    },
    selectedIndicator: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: AppColors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmark: {
        color: AppColors.text.white,
        fontSize: 14,
        fontWeight: 'bold',
    },
});