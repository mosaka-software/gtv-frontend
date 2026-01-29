import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { AssetType, ASSET_TYPE_CONFIGS } from '../CreateAssetScreen.types';
import { makeStyles } from './AssetTypeStep.styles';

interface AssetTypeStepProps {
    selectedType: AssetType | null;
    onSelectType: (type: AssetType) => void;
}

const AssetTypeStep: React.FC<AssetTypeStepProps> = ({
    selectedType,
    onSelectType,
}) => {
    const styles = makeStyles();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Select Asset Type</Text>

            {ASSET_TYPE_CONFIGS.map((config) => {
                const isDisabled = config.disabled === true;
                const isSelected = selectedType === config.type;

                return (
                    <Pressable
                        key={config.type}
                        style={[
                            styles.row,
                            isSelected && styles.rowSelected,
                            isDisabled && styles.rowDisabled,
                        ]}
                        onPress={() => !isDisabled && onSelectType(config.type)}
                        disabled={isDisabled}
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${config.title} asset type`}
                    >
                        {isDisabled && (
                            <View style={styles.comingSoonBadge}>
                                <Text style={styles.comingSoonText}>Coming Soon</Text>
                            </View>
                        )}
                        <Text
                            style={[
                                styles.rowTitle,
                                isSelected && styles.rowTitleSelected,
                            ]}
                        >
                            {config.title}
                        </Text>
                        <Text style={styles.rowDescription}>{config.description}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
};

export default AssetTypeStep;
