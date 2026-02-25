import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, Pressable, Text, View } from 'react-native';
import { makeStyles } from './SpotlightCard.styles';
import type { SpotlightCardProps } from './SpotlightCard.types';

const SpotlightCard: React.FC<SpotlightCardProps> = ({ data, onWatch, testID }) => {
    const styles = makeStyles();
    const safeData = data || {};
    const {
      imageUri = 'https://picsum.photos/200/300',
      title = "It's Florida, Man.",
    } = safeData;

    return (
        <View testID={testID}>
            <ImageBackground
              source={{ uri: imageUri }}
              style={styles.heroImage}
              resizeMode="cover"
            >
              <LinearGradient
                colors={['transparent', 'transparent', 'rgba(0,0,0,0.6)', '#000']}
                locations={[0, 0.4, 0.7, 1]}
                style={styles.gradient}
              />

              <View style={styles.heroContent}>
                <View style={styles.pillContainer}>
                  <Text style={styles.pillText}>Featured Project</Text>
                </View>

                <Text style={styles.title}>{title}</Text>

                <Pressable style={styles.playButton} onPress={onWatch}>
                  <Ionicons name="play" size={22} color="#000" />
                  <Text style={styles.playText}>Play</Text>
                </Pressable>
              </View>
            </ImageBackground>
        </View>
    );
};

export default SpotlightCard;
