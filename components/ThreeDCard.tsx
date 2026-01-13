import { Canvas, useFrame } from '@react-three/fiber';
import React, { useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PanGestureHandler, PanGestureHandlerGestureEvent, State } from 'react-native-gesture-handler';
import * as THREE from 'three';
import { ToddlerCard } from '../types/toddlerTypes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ThreeDCardProps {
  card: ToddlerCard;
  isFront: boolean;
  onFlip: () => void;
  frontText?: string;
  backText?: string;
  cardWidth?: number;
  cardHeight?: number;
  gradient?: [string, string];
  showBack: boolean;
  onSpeakText: (text: string) => void;
  isPlayingAudio: boolean;
  highlightedText: string;
  highlightAnimation: any; // Using any for now to avoid type issues
  highlightColor: any;
  animatedHighlightStyle: any;
  animatedTextStyle: any;
}

// 3D Card component
const Card3D = ({ 
  isFront, 
  frontText, 
  backText,
  showBack,
  onSpeakText,
  isPlayingAudio,
  highlightedText,
  onFlip,
  card,
  position
}: Omit<ThreeDCardProps, 'cardWidth' | 'cardHeight' | 'gradient' | 'highlightAnimation' | 'highlightColor' | 'animatedHighlightStyle' | 'animatedTextStyle'> & {
  card: ToddlerCard;
  onFlip: () => void;
  position: { x: number; y: number };
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<boolean>(false);

  // Rotate the card based on whether it's front or back
  useFrame((state, delta) => {
    if (groupRef.current) {
      // Add floating animation to the group
      groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
      // Add rotation based on drag position for true 3D effect
      // Similar to OrbitControls - horizontal drag rotates Y axis, vertical drag rotates X axis
      groupRef.current.rotation.y = position.x * 0.015; // Horizontal drag rotates around Y (yaw)
      groupRef.current.rotation.x = -position.y * 0.015; // Vertical drag rotates around X (pitch)
    }
  });

  // Determine text and color based on which side is showing
  const currentText = showBack ? (backText || '') : (frontText || '');
  const cardColor = showBack ? '#4ECDC4' : '#FF6B6B'; // Different colors for front/back

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => onSpeakText(currentText)}
        rotation={[0, showBack ? Math.PI : 0, 0]} // Flip based on showBack
      >
        <boxGeometry args={[4, 5, 0.2]} />
        <meshStandardMaterial 
          color={hovered ? '#FFEAA7' : cardColor} 
          metalness={0.1} 
          roughness={0.2} 
          emissive={hovered ? '#FFD700' : cardColor}
          emissiveIntensity={0.2}
        />
        
        {/* Add text to the front of the card */}
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[3.5, 4]} />
          <meshStandardMaterial 
            color="white" 
            transparent 
            opacity={0.9}
            emissive="white"
            emissiveIntensity={0.5}
          />
        </mesh>
      </mesh>
    </group>
  );
};

// Main 3D Card component that combines the canvas with 2D UI elements
const ThreeDCard: React.FC<ThreeDCardProps> = ({
  card,
  isFront,
  onFlip,
  frontText,
  backText,
  cardWidth = SCREEN_WIDTH * 0.8,
  cardHeight = SCREEN_HEIGHT * 0.5,
  gradient = ['#ffc842', '#ffd886'],
  showBack,
  onSpeakText,
  isPlayingAudio,
  highlightedText,
  highlightAnimation,
  highlightColor,
  animatedHighlightStyle,
  animatedTextStyle
}) => {
  // State for 3D card position
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 });
  const [initialPosition, setInitialPosition] = useState({ x: 0, y: 0 });
  const [isFlipping, setIsFlipping] = useState(false);
  
  const onGestureEvent = (event: PanGestureHandlerGestureEvent) => {
    const { absoluteX, absoluteY, translationX, translationY } = event.nativeEvent;
    setCardPosition({
      x: initialPosition.x - translationX / 50, // Invert for correct direction
      y: initialPosition.y - translationY / 50
    });
  };
  
  const onHandlerStateChange = (event: PanGestureHandlerGestureEvent) => {
    if (event.nativeEvent.state === State.BEGAN) {
      setInitialPosition(cardPosition); // Capture the starting position
    } else if (event.nativeEvent.state === State.END || event.nativeEvent.state === State.CANCELLED) {
      // Optional: Handle end of gesture
    }
  };

  const handleFlip = () => {
    setIsFlipping(true);
    // Add a small delay before calling onFlip to allow for animation
    setTimeout(() => {
      onFlip();
      setIsFlipping(false);
    }, 300); // 300ms delay to match animation duration
  };

  return (
    <PanGestureHandler onGestureEvent={onGestureEvent} onHandlerStateChange={onHandlerStateChange}>
      <View style={[styles.container, { width: cardWidth, height: cardHeight }]}>
        {/* 3D Canvas */}
        <View style={styles.canvasContainer}>
          <Canvas style={styles.canvas}>
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />
            
            <Card3D
              isFront={isFront}
              frontText={frontText || card.front.text}
              backText={backText || card.back.text}
              showBack={showBack}
              onSpeakText={onSpeakText}
              isPlayingAudio={isPlayingAudio}
              highlightedText={highlightedText}
              card={card}
              onFlip={handleFlip}
              position={cardPosition}
            />
          </Canvas>
        </View>

        {/* 2D Overlay UI - Positioned separately so gestures don't interfere */}
        <View pointerEvents="box-none" style={styles.overlayContainer}>
          {/* Text display */}
          <View pointerEvents="box-none" style={styles.textContainer}>
            {showBack ? (
              <>
                {card.back.sentence && (
                  <Text style={styles.sentenceText}>
                    {card.back.sentence}
                  </Text>
                )}
                <Text style={styles.mainText}>
                  {backText || card.back.text}
                </Text>
              </>
            ) : (
              <>
                {card.front.sentence && (
                  <Text style={styles.sentenceText}>
                    {card.front.sentence}
                  </Text>
                )}
                <Text style={styles.mainText}>
                  {frontText || card.front.text}
                </Text>
              </>
            )}
          </View>

          {/* Audio controls */}
          <View pointerEvents="box-none" style={styles.audioControls}>
            <TouchableOpacity
              onPress={() => onSpeakText(showBack ? (backText || card.back.text) : (frontText || card.front.text))}
              style={[styles.audioButton, isPlayingAudio && styles.audioButtonDisabled]}
              disabled={isPlayingAudio}
            >
              <Text style={styles.audioButtonText}>🔊 Say</Text>
            </TouchableOpacity>
            
            {showBack && card.back.sentence && (
              <TouchableOpacity
                onPress={() => onSpeakText(card.back.sentence!)}
                style={[styles.audioButton, isPlayingAudio && styles.audioButtonDisabled]}
                disabled={isPlayingAudio}
              >
                <Text style={styles.audioButtonText}>🗣️ Sentence</Text>
              </TouchableOpacity>
            )}
            
            {!showBack && card.front.sentence && (
              <TouchableOpacity
                onPress={() => onSpeakText(card.front.sentence!)}
                style={[styles.audioButton, isPlayingAudio && styles.audioButtonDisabled]}
                disabled={isPlayingAudio}
              >
                <Text style={styles.audioButtonText}>🗣️ Sentence</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Flip button */}
          <View pointerEvents="auto">
            <TouchableOpacity style={styles.flipButton} onPress={handleFlip} disabled={isFlipping}>
              <Text style={styles.flipButtonText}>{isFlipping ? '🔄 Flipping...' : '🔄 Flip Card'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  canvasContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  canvas: {
    width: '100%',
    height: '100%',
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    padding: 20,
  },
  textContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  mainText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  sentenceText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  audioControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  audioButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  audioButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  audioButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  flipButton: {
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    alignSelf: 'center',
    marginTop: 10,
  },
  flipButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ThreeDCard;