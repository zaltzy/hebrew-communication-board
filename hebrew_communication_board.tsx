import React, { useState, useRef, useEffect } from 'react';
import { Plus, Edit3, X, Move, RotateCcw, Image, Smile, Upload, Save, Loader } from 'lucide-react';

const HebrewCommunicationBoard = () => {
  const GRID_SIZE = 20;
  const MIN_WIDTH = 100;
  const MIN_HEIGHT = 80;

  // Firebase configuration - you'll need to replace with your config
    const firebaseConfig = {
      apiKey: "AIzaSyBrn7ouBpYgs1lkGP3Dg6ZwIjALYLkmsBk",
      authDomain: "hebrew-communication-board.firebaseapp.com",
      projectId: "hebrew-communication-board",
      storageBucket: "hebrew-communication-board.firebasestorage.app",
      messagingSenderId: "625935807783",
      appId: "1:625935807783:web:0df01936d9c0ffa6fa2502",
      measurementId: "G-GF4YHZWMEZ"
    };

  const [cards, setCards] = useState([
    { id: 1, hebrew: 'מים', imageType: 'emoji', imageUrl: '💧', x: 20, y: 20, width: 120, height: 100 },
    { id: 2, hebrew: 'אוכל', imageType: 'emoji', imageUrl: '🍽️', x: 160, y: 20, width: 120, height: 100 },
    { id: 3, hebrew: 'שירותים', imageType: 'emoji', imageUrl: '🚽', x: 300, y: 20, width: 120, height: 100 },
    { id: 4, hebrew: 'כאב', imageType: 'emoji', imageUrl: '😣', x: 440, y: 20, width: 120, height: 100 },
    { id: 5, hebrew: 'עייף', imageType: 'emoji', imageUrl: '😴', x: 20, y: 140, width: 120, height: 100 },
    { id: 6, hebrew: 'חם', imageType: 'emoji', imageUrl: '🥵', x: 160, y: 140, width: 120, height: 100 },
    { id: 7, hebrew: 'קר', imageType: 'emoji', imageUrl: '🥶', x: 300, y: 140, width: 120, height: 100 },
    { id: 8, hebrew: 'עזרה', imageType: 'emoji', imageUrl: '🆘', x: 440, y: 140, width: 120, height: 100 },
    { id: 9, hebrew: 'כן', imageType: 'emoji', imageUrl: '✅', x: 20, y: 260, width: 120, height: 100 },
    { id: 10, hebrew: 'לא', imageType: 'emoji', imageUrl: '❌', x: 160, y: 260, width: 120, height: 100 },
    { id: 11, hebrew: 'תודה', imageType: 'emoji', imageUrl: '🙏', x: 300, y: 260, width: 120, height: 100 },
    { id: 12, hebrew: 'מטפלת', imageType: 'emoji', imageUrl: '👩‍⚕️', x: 440, y: 260, width: 120, height: 100 },
    { id: 13, hebrew: 'טלוויזיה', imageType: 'emoji', imageUrl: '📺', x: 20, y: 380, width: 120, height: 100 },
    { id: 14, hebrew: 'מוזיקה', imageType: 'emoji', imageUrl: '🎵', x: 160, y: 380, width: 120, height: 100 },
    { id: 15, hebrew: 'שמח', imageType: 'emoji', imageUrl: '😊', x: 300, y: 380, width: 120, height: 100 },
    { id: 16, hebrew: 'עצוב', imageType: 'emoji', imageUrl: '😢', x: 440, y: 380, width: 120, height: 100 }
  ]);
  
  const [selectedCard, setSelectedCard] = useState(null);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [draggedCard, setDraggedCard] = useState(null);
  const [isResizing, setIsResizing] = useState(null);
  const [dragPreview, setDragPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [firebaseInitialized, setFirebaseInitialized] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  const boardRef = useRef(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const fileInputRef = useRef(null);

  const [newCard, setNewCard] = useState({
    hebrew: '',
    imageType: 'emoji',
    imageUrl: '🔷'
  });

  // Firebase initialization
  useEffect(() => {
    const initializeFirebase = async () => {
      if (typeof window !== 'undefined') {
        try {
          // Load Firebase SDK from CDN
          if (!window.firebase) {
            await loadFirebaseSDK();
          }
          
          // Initialize Firebase
          if (!window.firebase.apps.length) {
            window.firebase.initializeApp(firebaseConfig);
          }
          
          setFirebaseInitialized(true);
          loadCardsFromDB();
        } catch (error) {
          console.error('Firebase initialization error:', error);
          // Continue with local storage fallback
          loadCardsFromLocal();
        }
      }
    };

    initializeFirebase();
  }, []);

  // Load Firebase SDK
  const loadFirebaseSDK = () => {
    return new Promise((resolve, reject) => {
      if (window.firebase) {
        resolve();
        return;
      }

      const script1 = document.createElement('script');
      script1.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js';
      script1.onload = () => {
        const script2 = document.createElement('script');
        script2.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore-compat.js';
        script2.onload = () => {
          const script3 = document.createElement('script');
          script3.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-storage-compat.js';
          script3.onload = resolve;
          script3.onerror = reject;
          document.head.appendChild(script3);
        };
        script2.onerror = reject;
        document.head.appendChild(script2);
      };
      script1.onerror = reject;
      document.head.appendChild(script1);
    });
  };

  // Auto-save cards when they change
  useEffect(() => {
    if (firebaseInitialized && cards.length > 0) {
      const timeoutId = setTimeout(() => {
        saveCardsToDB();
      }, 1000); // Save 1 second after last change

      return () => clearTimeout(timeoutId);
    }
  }, [cards, firebaseInitialized]);

  // Database operations
  const saveCardsToDB = async () => {
    if (!firebaseInitialized) {
      saveCardsToLocal();
      return;
    }

    try {
      setIsSaving(true);
      const db = window.firebase.firestore();
      await db.collection('communication_boards').doc('default').set({
        cards: cards,
        lastUpdated: new Date().toISOString()
      });
      setLastSaved(new Date());
      console.log('Cards saved to Firebase');
    } catch (error) {
      console.error('Error saving to Firebase:', error);
      // Fallback to local storage
      saveCardsToLocal();
    } finally {
      setIsSaving(false);
    }
  };

  const loadCardsFromDB = async () => {
    if (!firebaseInitialized) {
      loadCardsFromLocal();
      return;
    }

    try {
      setIsLoading(true);
      const db = window.firebase.firestore();
      const doc = await db.collection('communication_boards').doc('default').get();
      
      if (doc.exists) {
        const data = doc.data();
        if (data.cards && data.cards.length > 0) {
          setCards(data.cards);
          setLastSaved(new Date(data.lastUpdated));
          console.log('Cards loaded from Firebase');
        }
      }
    } catch (error) {
      console.error('Error loading from Firebase:', error);
      // Fallback to local storage
      loadCardsFromLocal();
    } finally {
      setIsLoading(false);
    }
  };

  // Local storage fallback
  const saveCardsToLocal = () => {
    try {
      localStorage.setItem('communication_board_cards', JSON.stringify(cards));
      setLastSaved(new Date());
      console.log('Cards saved to local storage');
    } catch (error) {
      console.error('Error saving to local storage:', error);
    }
  };

  const loadCardsFromLocal = () => {
    try {
      const saved = localStorage.getItem('communication_board_cards');
      if (saved) {
        const parsedCards = JSON.parse(saved);
        if (parsedCards.length > 0) {
          setCards(parsedCards);
          console.log('Cards loaded from local storage');
        }
      }
    } catch (error) {
      console.error('Error loading from local storage:', error);
    }
  };

  // Photo upload to Firebase Storage
  const uploadPhotoToFirebase = async (file) => {
    if (!firebaseInitialized || !file) return null;

    try {
      setUploadingPhoto(true);
      const storage = window.firebase.storage();
      const storageRef = storage.ref();
      const photoRef = storageRef.child(`photos/${Date.now()}_${file.name}`);
      
      await photoRef.put(file);
      const downloadURL = await photoRef.getDownloadURL();
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading photo:', error);
      return null;
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Handle photo file selection
  const handlePhotoUpload = async (file) => {
    if (!file) return;

    if (firebaseInitialized) {
      const photoURL = await uploadPhotoToFirebase(file);
      if (photoURL) {
        if (editingCard) {
          setEditingCard(prev => ({ ...prev, imageUrl: photoURL, imageType: 'photo' }));
        } else {
          setNewCard(prev => ({ ...prev, imageUrl: photoURL, imageType: 'photo' }));
        }
      }
    } else {
      // Fallback: convert to base64 for local use
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64URL = e.target.result;
        if (editingCard) {
          setEditingCard(prev => ({ ...prev, imageUrl: base64URL, imageType: 'photo' }));
        } else {
          setNewCard(prev => ({ ...prev, imageUrl: base64URL, imageType: 'photo' }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Snap to grid function
  const snapToGrid = (value) => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE;
  };

  // Check if two rectangles overlap
  const rectanglesOverlap = (rect1, rect2) => {
    return !(rect1.x + rect1.width <= rect2.x || 
             rect2.x + rect2.width <= rect1.x || 
             rect1.y + rect1.height <= rect2.y || 
             rect2.y + rect2.height <= rect1.y);
  };

  // Find the best position for a card, avoiding overlaps
  const findBestPosition = (targetCard, excludeId = null) => {
    const otherCards = cards.filter(card => card.id !== excludeId);
    let bestX = snapToGrid(targetCard.x);
    let bestY = snapToGrid(targetCard.y);
    
    // Check if current position is free
    const targetRect = { x: bestX, y: bestY, width: targetCard.width, height: targetCard.height };
    const hasOverlap = otherCards.some(card => 
      rectanglesOverlap(targetRect, { x: card.x, y: card.y, width: card.width, height: card.height })
    );
    
    if (!hasOverlap) {
      return { x: bestX, y: bestY };
    }

    // Find nearest free position in a spiral pattern
    const maxDistance = 20;
    for (let distance = 1; distance <= maxDistance; distance++) {
      for (let dx = -distance; dx <= distance; dx++) {
        for (let dy = -distance; dy <= distance; dy++) {
          if (Math.abs(dx) !== distance && Math.abs(dy) !== distance) continue;
          
          const testX = snapToGrid(targetCard.x + dx * GRID_SIZE);
          const testY = snapToGrid(targetCard.y + dy * GRID_SIZE);
          
          if (testX < 0 || testY < 0) continue;
          
          const testRect = { x: testX, y: testY, width: targetCard.width, height: targetCard.height };
          const hasOverlap = otherCards.some(card => 
            rectanglesOverlap(testRect, { x: card.x, y: card.y, width: card.width, height: card.height })
          );
          
          if (!hasOverlap) {
            return { x: testX, y: testY };
          }
        }
      }
    }
    
    return { x: bestX, y: bestY }; // Fallback to original position
  };

  // Handle card repositioning when dragging
  const handleCardReposition = (draggedCardId, newX, newY) => {
    const draggedCard = cards.find(c => c.id === draggedCardId);
    if (!draggedCard) return;

    const draggedRect = { x: newX, y: newY, width: draggedCard.width, height: draggedCard.height };
    
    // Find cards that overlap with the dragged card
    const overlappingCard = cards.find(card => 
      card.id !== draggedCardId && 
      rectanglesOverlap(draggedRect, { x: card.x, y: card.y, width: card.width, height: card.height })
    );

    if (overlappingCard) {
      // Swap positions
      setCards(prev => prev.map(card => {
        if (card.id === draggedCardId) {
          return { ...card, x: overlappingCard.x, y: overlappingCard.y };
        } else if (card.id === overlappingCard.id) {
          return { ...card, x: draggedCard.x, y: draggedCard.y };
        }
        return card;
      }));
    } else {
      // No overlap, just move to new position
      setCards(prev => prev.map(card =>
        card.id === draggedCardId ? { ...card, x: newX, y: newY } : card
      ));
    }
  };

  // Text-to-speech function
  const speakText = (hebrew) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(hebrew);
      utterance.lang = 'he-IL';
      utterance.rate = 0.8;
      utterance.pitch = 1.0;
      speechSynthesis.speak(utterance);
    }
  };

  // Mouse event handlers for dragging
  const handleMouseDown = (e, cardId, action = 'drag') => {
    e.preventDefault();
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    if (action === 'resize') {
      setIsResizing(cardId);
      resizeStart.current = {
        x: e.clientX,
        y: e.clientY,
        width: card.width,
        height: card.height
      };
    } else {
      setDraggedCard(cardId);
      const rect = e.currentTarget.getBoundingClientRect();
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setDragPreview({ x: card.x, y: card.y, width: card.width, height: card.height });
    }
  };

  const handleMouseMove = (e) => {
    if (draggedCard) {
      const boardRect = boardRef.current.getBoundingClientRect();
      const rawX = e.clientX - boardRect.left - dragOffset.current.x;
      const rawY = e.clientY - boardRect.top - dragOffset.current.y;
      const newX = snapToGrid(Math.max(0, rawX));
      const newY = snapToGrid(Math.max(0, rawY));
      
      setDragPreview({ 
        x: newX, 
        y: newY, 
        width: dragPreview.width, 
        height: dragPreview.height 
      });
    }
    
    if (isResizing) {
      const deltaX = e.clientX - resizeStart.current.x;
      const deltaY = e.clientY - resizeStart.current.y;
      const rawWidth = resizeStart.current.width + deltaX;
      const rawHeight = resizeStart.current.height + deltaY;
      const newWidth = snapToGrid(Math.max(MIN_WIDTH, rawWidth));
      const newHeight = snapToGrid(Math.max(MIN_HEIGHT, rawHeight));
      
      setCards(prev => prev.map(card =>
        card.id === isResizing
          ? { ...card, width: newWidth, height: newHeight }
          : card
      ));
    }
  };

  const handleMouseUp = () => {
    if (draggedCard && dragPreview) {
      handleCardReposition(draggedCard, dragPreview.x, dragPreview.y);
    }
    setDraggedCard(null);
    setIsResizing(null);
    setDragPreview(null);
  };

  useEffect(() => {
    if (draggedCard || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggedCard, isResizing, dragPreview]);

  const addCard = () => {
    if (!newCard.hebrew || !newCard.imageUrl) return;
    
    const newId = Math.max(...cards.map(c => c.id), 0) + 1;
    const tempCard = {
      id: newId,
      hebrew: newCard.hebrew,
      imageType: newCard.imageType,
      imageUrl: newCard.imageUrl,
      x: snapToGrid(60 + (cards.length % 5) * 140),
      y: snapToGrid(60 + Math.floor(cards.length / 5) * 120),
      width: 120,
      height: 100
    };

    const bestPosition = findBestPosition(tempCard);
    const newCardData = { ...tempCard, ...bestPosition };
    
    setCards([...cards, newCardData]);
    setNewCard({ hebrew: '', imageType: 'emoji', imageUrl: '🔷' });
    setIsAddingCard(false);
  };

  const editCard = (cardId, updates) => {
    setCards(prev => prev.map(card =>
      card.id === cardId ? { ...card, ...updates } : card
    ));
    setEditingCard(null);
  };

  const deleteCard = (cardId) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
    setEditingCard(null);
  };

  const resetLayout = () => {
    setCards(prev => prev.map((card, index) => ({
      ...card,
      x: snapToGrid(20 + (index % 4) * 140),
      y: snapToGrid(20 + Math.floor(index / 4) * 120),
      width: 120,
      height: 100
    })));
  };

  const renderCardImage = (card) => {
    if (card.imageType === 'photo' && card.imageUrl) {
      return (
        <img 
          src={card.imageUrl}
          alt={card.hebrew}
          className="w-8 h-8 object-cover rounded mb-1"
          style={{ maxWidth: Math.min(card.width * 0.6, 40), maxHeight: Math.min(card.height * 0.4, 40) }}
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      );
    } else {
      return (
        <div 
          className="mb-1"
          style={{ fontSize: Math.min(card.width / 6, card.height / 4, 28) }}
        >
          {card.imageUrl}
        </div>
      );
    }
  };

  return (
    <div className="w-full h-screen bg-blue-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-800">
            לוח תקשורת בעברית
          </h1>
          {/* Status indicators */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            {isSaving && (
              <div className="flex items-center gap-1">
                <Loader size={16} className="animate-spin" />
                שומר...
              </div>
            )}
            {lastSaved && !isSaving && (
              <div className="text-green-600">
                נשמר: {lastSaved.toLocaleTimeString('he-IL')}
              </div>
            )}
            <div className={`w-2 h-2 rounded-full ${firebaseInitialized ? 'bg-green-500' : 'bg-yellow-500'}`} 
                 title={firebaseInitialized ? 'מחובר לענן' : 'שמירה מקומית'} />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsAddingCard(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            הוסף כרטיס
          </button>
          <button
            onClick={resetLayout}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <RotateCcw size={20} />
            איפוס מיקום
          </button>
          <button
            onClick={saveCardsToDB}
            disabled={isSaving}
            className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            {isSaving ? <Loader size={20} className="animate-spin" /> : <Save size={20} />}
            שמור
          </button>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 flex items-center gap-3">
            <Loader size={24} className="animate-spin" />
            <span className="text-lg">טוען כרטיסים...</span>
          </div>
        </div>
      )}

      {/* Grid Background */}
      <div 
        ref={boardRef}
        className="relative w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden"
        style={{ 
          height: 'calc(100vh - 80px)',
          backgroundImage: `radial-gradient(circle, #e2e8f0 1px, transparent 1px)`,
          backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`
        }}
      >
        {/* Drag Preview */}
        {dragPreview && draggedCard && (
          <div
            className="absolute bg-blue-200 border-2 border-blue-400 rounded-xl opacity-50 pointer-events-none z-10"
            style={{
              left: dragPreview.x,
              top: dragPreview.y,
              width: dragPreview.width,
              height: dragPreview.height
            }}
          />
        )}

        {cards.map(card => (
          <div
            key={card.id}
            className={`absolute bg-white rounded-xl shadow-lg border-2 border-gray-200 cursor-pointer hover:shadow-xl transition-all duration-200 select-none ${
              draggedCard === card.id ? 'opacity-50 z-20' : ''
            } ${isResizing === card.id ? 'ring-2 ring-blue-400' : ''}`}
            style={{
              left: card.x,
              top: card.y,
              width: card.width,
              height: card.height
            }}
            onClick={() => speakText(card.hebrew)}
            onMouseDown={(e) => handleMouseDown(e, card.id)}
          >
            {/* Card Content */}
            <div className="flex flex-col items-center justify-center h-full p-2 relative">
              {renderCardImage(card)}
              
              {/* Text */}
              <div 
                className="font-bold text-gray-800 text-center leading-tight"
                style={{ fontSize: Math.min(card.width / 8, card.height / 5, 18) }}
              >
                {card.hebrew}
              </div>
              
              {/* Edit button */}
              <button
                className="absolute top-1 right-1 p-1 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingCard({ ...card });
                }}
                title="ערוך כרטיס"
              >
                <Edit3 size={12} className="text-gray-600" />
              </button>
              
              {/* Resize handle */}
              <div
                className="absolute bottom-0 right-0 w-4 h-4 bg-gray-300 rounded-tl-lg cursor-se-resize hover:bg-gray-400 transition-colors"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  handleMouseDown(e, card.id, 'resize');
                }}
              >
                <div className="absolute bottom-1 right-1 w-1 h-1 bg-white rounded-full"></div>
                <div className="absolute bottom-1 right-2 w-1 h-1 bg-white rounded-full"></div>
                <div className="absolute bottom-2 right-1 w-1 h-1 bg-white rounded-full"></div>
              </div>
              
              {/* Drag handle */}
              <div className="absolute top-1 left-1 p-1 cursor-move opacity-50 hover:opacity-100 transition-opacity">
                <Move size={12} className="text-gray-500" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handlePhotoUpload(e.target.files[0])}
        className="hidden"
      />

      {/* Add Card Modal */}
      {isAddingCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-right">הוסף כרטיס חדש</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-right">טקסט בעברית</label>
                <input
                  type="text"
                  value={newCard.hebrew}
                  onChange={(e) => setNewCard(prev => ({ ...prev, hebrew: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-right"
                  placeholder="לדוגמה: מים"
                />
              </div>
              
              {/* Image Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 text-right">סוג תמונה</label>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => setNewCard(prev => ({ ...prev, imageType: 'emoji', imageUrl: '🔷' }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                      newCard.imageType === 'emoji' 
                        ? 'bg-blue-100 border-blue-500 text-blue-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-700'
                    }`}
                  >
                    <Smile size={16} />
                    אמוג'י
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCard(prev => ({ ...prev, imageType: 'photo', imageUrl: '' }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                      newCard.imageType === 'photo' 
                        ? 'bg-blue-100 border-blue-500 text-blue-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-700'
                    }`}
                  >
                    <Image size={16} />
                    תמונה
                  </button>
                </div>
              </div>

              {/* Image input based on type */}
              {newCard.imageType === 'emoji' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">אמוג'י</label>
                  <input
                    type="text"
                    value={newCard.imageUrl}
                    onChange={(e) => setNewCard(prev => ({ ...prev, imageUrl: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="🔷"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-right">תמונה</label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100"
                    >
                      {uploadingPhoto ? (
                        <>
                          <Loader size={16} className="animate-spin" />
                          מעלה...
                        </>
                      ) : (
                        <>
                          <Upload size={16} />
                          העלה תמונה
                        </>
                      )}
                    </button>
                    {newCard.imageUrl && (
                      <div className="flex items-center gap-2">
                        <img src={newCard.imageUrl} alt="Preview" className="w-10 h-10 object-cover rounded" />
                        <span className="text-sm text-green-600">תמונה נבחרה</span>
                      </div>
                    )}
                    <input
                      type="text"
                      value={newCard.imageUrl}
                      onChange={(e) => setNewCard(prev => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="או הדבק קישור לתמונה"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={addCard}
                disabled={uploadingPhoto}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white py-2 rounded-lg transition-colors"
              >
                הוסף
              </button>
              <button
                onClick={() => setIsAddingCard(false)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Card Modal */}
      {editingCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-right">ערוך כרטיס</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-right">טקסט בעברית</label>
                <input
                  type="text"
                  value={editingCard.hebrew}
                  onChange={(e) => setEditingCard(prev => ({ ...prev, hebrew: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-right"
                />
              </div>
              
              {/* Image Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 text-right">סוג תמונה</label>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => setEditingCard(prev => ({ ...prev, imageType: 'emoji' }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                      editingCard.imageType === 'emoji' 
                        ? 'bg-blue-100 border-blue-500 text-blue-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-700'
                    }`}
                  >
                    <Smile size={16} />
                    אמוג'י
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCard(prev => ({ ...prev, imageType: 'photo' }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                      editingCard.imageType === 'photo' 
                        ? 'bg-blue-100 border-blue-500 text-blue-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-700'
                    }`}
                  >
                    <Image size={16} />
                    תמונה
                  </button>
                </div>
              </div>

              {/* Image input based on type */}
              {editingCard.imageType === 'emoji' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">אמוג'י</label>
                  <input
                    type="text"
                    value={editingCard.imageUrl}
                    onChange={(e) => setEditingCard(prev => ({ ...prev, imageUrl: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-right">תמונה</label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100"
                    >
                      {uploadingPhoto ? (
                        <>
                          <Loader size={16} className="animate-spin" />
                          מעלה...
                        </>
                      ) : (
                        <>
                          <Upload size={16} />
                          העלה תמונה חדשה
                        </>
                      )}
                    </button>
                    {editingCard.imageUrl && (
                      <div className="flex items-center gap-2">
                        <img src={editingCard.imageUrl} alt="Preview" className="w-10 h-10 object-cover rounded" />
                        <span className="text-sm text-green-600">תמונה נבחרה</span>
                      </div>
                    )}
                    <input
                      type="text"
                      value={editingCard.imageUrl}
                      onChange={(e) => setEditingCard(prev => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="או הדבק קישור לתמונה"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => editCard(editingCard.id, editingCard)}
                disabled={uploadingPhoto}
                className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-2 rounded-lg transition-colors"
              >
                שמור
              </button>
              <button
                onClick={() => deleteCard(editingCard.id)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition-colors"
              >
                מחק
              </button>
              <button
                onClick={() => setEditingCard(null)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HebrewCommunicationBoard;
