const sidebar = document.getElementById('sidebar');
const openSidebarBtn = document.getElementById('openSidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebar');
const container = document.querySelector('.container');
const homeBtn = document.getElementById('homeBtn');

// État initial - sidebar ouverte
let sidebarCollapsed = false;

// Fonction pour basculer la sidebar
function toggleSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
    
    if (sidebarCollapsed) {
        sidebar.classList.add('collapsed');
        container.classList.add('expanded');
        openSidebarBtn.classList.remove('hidden');
        toggleSidebarBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
    } else {
        sidebar.classList.remove('collapsed');
        container.classList.remove('expanded');
        openSidebarBtn.classList.add('hidden');
        toggleSidebarBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
    }
}

// Événements
toggleSidebarBtn.addEventListener('click', toggleSidebar);
openSidebarBtn.addEventListener('click', () => {
    sidebarCollapsed = false;
    sidebar.classList.remove('collapsed');
    container.classList.remove('expanded');
    openSidebarBtn.classList.add('hidden');
    toggleSidebarBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
});

// Menu pour revenir à l'accueil
homeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showStep(1);
});



let currentStep = 1;

// Éléments du DOM
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');
const historySection = document.getElementById('historySection');
const gallerySection = document.getElementById('gallerySection');

// Champs de texte
const userDescriptionEl = document.getElementById('userDescription');
const charCountEl = document.getElementById('charCount');
const finalPromptEl = document.getElementById('finalPrompt');
const finalPromptOriginalEl = document.getElementById('finalPromptOriginal');
const promptSuggestionsEl = document.getElementById('promptSuggestions');
const imageContainerEl = document.getElementById('imageContainer');

// Sections d'amélioration
const suggestionsSection = document.getElementById('suggestionsSection');
const originalPromptSection = document.getElementById('originalPromptSection');
const improvementChoice = document.getElementById('improvementChoice');

// Boutons
const generatePromptBtn = document.getElementById('generatePromptBtn');
const generateImageBtn = document.getElementById('generateImageBtn');
const generateImageBtnOriginal = document.getElementById('generateImageBtnOriginal');
const improvePromptYes = document.getElementById('improvePromptYes');
const improvePromptNo = document.getElementById('improvePromptNo');
const restartBtn = document.getElementById('restartBtn');

// Messages
const errorMessageEl = document.getElementById('errorMessage');
const errorTextEl = document.getElementById('errorText');
const closeErrorBtn = document.getElementById('closeError');

// Variables pour les nouvelles fonctionnalités
let currentImageUrl = '';
let imageTitle = '';
let userWantsImprovement = true;
let imageHistory = [];
let conversationHistory = [];


const historyBtn = document.getElementById('historyBtn');
const galleryBtn = document.getElementById('galleryBtn');

// Afficher l'historique
historyBtn.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllSections();
    historySection.classList.remove('hidden');
    historySection.classList.add('active');
    loadHistory();
    scrollToTop();
});

// Afficher la bibliothèque
galleryBtn.addEventListener('click', (e) => {
    e.preventDefault();
    hideAllSections();
    gallerySection.classList.remove('hidden');
    gallerySection.classList.add('active');
    loadGallery();
    scrollToTop();
});

function hideAllSections() {
    step1.classList.remove('active');
    step2.classList.remove('active');
    step3.classList.remove('active');
    historySection.classList.remove('active');
    gallerySection.classList.remove('active');
    
    step1.classList.add('hidden');
    step2.classList.add('hidden');
    step3.classList.add('hidden');
    historySection.classList.add('hidden');
    gallerySection.classList.add('hidden');
}

function showStep(step) {
    hideAllSections();
    if (step === 1) {
        step1.classList.remove('hidden');
        step1.classList.add('active');
    } else if (step === 2) {
        step2.classList.remove('hidden');
        step2.classList.add('active');
    } else if (step === 3) {
        step3.classList.remove('hidden');
        step3.classList.add('active');
    }
    currentStep = step;
    scrollToTop();
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


userDescriptionEl.addEventListener('input', () => {
    const count = userDescriptionEl.value.length;
    charCountEl.textContent = `${count} / 500`;
    
    if (count > 450) {
        charCountEl.style.color = '#ff4757';
        charCountEl.style.fontWeight = 'bold';
    } else if (count > 400) {
        charCountEl.style.color = '#ffa502';
    } else {
        charCountEl.style.color = 'rgba(255, 255, 255, 0.6)';
        charCountEl.style.fontWeight = 'normal';
    }
});


function showError(message) {
    errorTextEl.textContent = message;
    errorMessageEl.style.display = 'flex';
    setTimeout(() => errorMessageEl.style.display = 'none', 6000);
}

closeErrorBtn.addEventListener('click', () => {
    errorMessageEl.style.display = 'none';
});

function showSuccess(message) {
    const successEl = document.createElement('div');
    successEl.className = 'success-message';
    successEl.innerHTML = `<span><i class="fas fa-check-circle"></i></span><span>${message}</span>`;
    document.body.appendChild(successEl);
    setTimeout(() => successEl.remove(), 3000);
}


generatePromptBtn.addEventListener('click', async () => {
    const description = userDescriptionEl.value.trim();
    
    if (!description) {
        showError('⚠️ Veuillez entrer une description');
        return;
    }
    
    if (description.length < 15) {
        showError('⚠️ Description trop courte (minimum 15 caractères)');
        return;
    }
    
    // Passer à l'étape 2
    showStep(2);
    
    // Afficher la section de choix et cacher les autres
    improvementChoice.classList.remove('hidden');
    suggestionsSection.classList.add('hidden');
    originalPromptSection.classList.add('hidden');
});


improvePromptYes.addEventListener('click', async () => {
    userWantsImprovement = true;
    const description = userDescriptionEl.value.trim();
    
    // Désactiver les boutons de choix
    improvePromptYes.disabled = true;
    improvePromptNo.disabled = true;
    improvePromptYes.innerHTML = '<div class="btn-spinner"></div> Amélioration en cours...';
    
    try {
        let improvedPrompt;
        
        // Construction du prompt système pour l'IA
        // On demande à l'IA d'agir comme un expert en prompting
        const systemInstruction = "You are an expert at creating detailed image generation prompts. Transform this user description into a highly detailed, artistic prompt optimized for AI image generation (Flux.1). Add details about style, lighting, composition. Keep it under 150 words and in English. User description: ";
        
        const fullQuery = systemInstruction + description;
        
        // Appel à l'API Pollinations Text

        const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(fullQuery)}?model=openai`);
        
        if (!response.ok) {
            throw new Error('Erreur API Texte');
        }
        
        // Pollinations renvoie directement le texte brut
        improvedPrompt = await response.text();
        
        // Nettoyage éventuel si l'IA ajoute des guillemets
        improvedPrompt = improvedPrompt.replace(/^"|"$/g, '').trim();

        // CACHER la section de choix
        improvementChoice.classList.add('hidden');
        
        // Afficher les suggestions
        displaySuggestions(description, improvedPrompt);
        suggestionsSection.classList.remove('hidden');
        originalPromptSection.classList.add('hidden');
        
        showSuccess('✨ Prompt amélioré avec succès !');
        scrollToTop();
        
    } catch (error) {
        console.error('Erreur:', error);
        // Utiliser amélioration locale en cas d'erreur réseau
        const improvedPrompt = improvePromptLocally(description);
        
        improvementChoice.classList.add('hidden');
        displaySuggestions(description, improvedPrompt);
        suggestionsSection.classList.remove('hidden');
        originalPromptSection.classList.add('hidden');
        showSuccess('✨ Prompt amélioré (mode local)');
        scrollToTop();
    } finally {
        improvePromptYes.disabled = false;
        improvePromptNo.disabled = false;
        improvePromptYes.innerHTML = '<i class="fas fa-check mr-2"></i> Oui, améliorer';
    }
});

improvePromptNo.addEventListener('click', () => {
    userWantsImprovement = false;
    const originalDescription = userDescriptionEl.value.trim();
    finalPromptOriginalEl.value = originalDescription;
    
    // CACHER la section de choix
    improvementChoice.classList.add('hidden');
    
    suggestionsSection.classList.add('hidden');
    originalPromptSection.classList.remove('hidden');
    showSuccess('Utilisation de votre description originale');
    scrollToTop();
});


function improvePromptLocally(description) {
    const styles = [
        'digital art, highly detailed',
        'professional photography, 8K resolution',
        'cinematic composition, dramatic lighting',
        'photorealistic, ultra detailed',
        'artistic masterpiece, vibrant colors'
    ];
    
    const enhancements = [
        'sharp focus, intricate details',
        'perfect composition, rule of thirds',
        'studio lighting, volumetric fog',
        'trending on artstation, award winning',
        'masterful technique, stunning visuals'
    ];
    
    const style = styles[Math.floor(Math.random() * styles.length)];
    const enhancement = enhancements[Math.floor(Math.random() * enhancements.length)];
    
    return `${description}, ${style}, ${enhancement}`;
}


function displaySuggestions(original, improved) {
    promptSuggestionsEl.innerHTML = `
        <div class="suggestion-box original">
            <div class="suggestion-label"><i class="fas fa-pen mr-1"></i> Votre description</div>
            <p>${original}</p>
        </div>
        <div class="suggestion-arrow"><i class="fas fa-arrow-right"></i></div>
        <div class="suggestion-box improved">
            <div class="suggestion-label"><i class="fas fa-star mr-1"></i> Version optimisée</div>
            <p>${improved}</p>
        </div>
    `;
    
    finalPromptEl.value = improved;
}


generateImageBtn.addEventListener('click', async () => {
    const prompt = finalPromptEl.value.trim();
    await generateImage(prompt);
});

generateImageBtnOriginal.addEventListener('click', async () => {
    const prompt = finalPromptOriginalEl.value.trim();
    await generateImage(prompt);
});

async function generateImage(prompt) {
    if (!prompt) {
        showError('⚠️ Le prompt ne peut pas être vide');
        return;
    }
    
    // Désactiver les boutons
    generateImageBtn.disabled = true;
    if (generateImageBtnOriginal) generateImageBtnOriginal.disabled = true;
    generateImageBtn.innerHTML = '<div class="btn-spinner"></div> Création en cours...';
    if (generateImageBtnOriginal) generateImageBtnOriginal.innerHTML = '<div class="btn-spinner"></div> Création en cours...';
    
    // Passer à l'étape 3 avec loader
    showStep(3);
    showImageLoader(prompt);
    
    try {
        // Utiliser Pollinations.ai
        const imageUrl = await generateWithPollinations(prompt);
        
        // Vérifier que l'URL est valide
        if (!imageUrl || !imageUrl.startsWith('http')) {
            throw new Error('URL d\'image invalide');
        }
        
        // Précharger l'image pour s'assurer qu'elle est disponible
        await preloadImage(imageUrl);
        
        // Sauvegarder l'image et l'historique
        currentImageUrl = imageUrl;
        imageTitle = prompt.substring(0, 50) + (prompt.length > 50 ? '...' : '');
        saveToHistory(prompt, imageUrl);
        saveToGallery(imageUrl, prompt);
        
        // Afficher l'image APRÈS préchargement
        displayImage(imageUrl);
        showSuccess('🎉 Image générée avec succès !');
        
    } catch (error) {
        console.error('Erreur:', error);
        showError('❌ Erreur lors de la génération');
        imageContainerEl.innerHTML = `
            <div class="error-state">
                <div class="error-icon"><i class="fas fa-exclamation-triangle"></i></div>
                <p>Impossible de générer l'image</p>
                <button class="btn-retry mt-4" onclick="showStep(1)">
                    <i class="fas fa-redo mr-2"></i> Réessayer
                </button>
            </div>
        `;
    } finally {
        generateImageBtn.disabled = false;
        if (generateImageBtnOriginal) generateImageBtnOriginal.disabled = false;
        generateImageBtn.innerHTML = '<i class="fas fa-paint-brush mr-2"></i> Générer l\'image';
        if (generateImageBtnOriginal) generateImageBtnOriginal.innerHTML = '<i class="fas fa-paint-brush mr-2"></i> Générer l\'image';
    }
}

// Fonction pour précharger l'image
function preloadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => reject(new Error('Échec du chargement de l\'image'));
        img.src = url;
        
        // Timeout après 30 secondes
        setTimeout(() => reject(new Error('Timeout du chargement de l\'image')), 30000);
    });
}


async function generateWithPollinations(prompt) {
    const encoded = encodeURIComponent(prompt);
    const timestamp = Date.now();
    return `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=1024&seed=${timestamp}&nologo=true&enhance=true`;
}


function showImageLoader(prompt) {
    // Afficher l'épinglette avec le titre
    const imageTitlePin = document.getElementById('imageTitlePin');
    const imageTitleText = document.getElementById('imageTitleText');
    imageTitleText.textContent = prompt.substring(0, 50) + (prompt.length > 50 ? '...' : '');
    imageTitlePin.classList.remove('hidden');
    
    // Afficher l'indicateur de chargement
    imageContainerEl.innerHTML = `
        <div class="image-loader">
            <div class="loading-spinner">
                <div class="spinner-circle"></div>
            </div>
            <p class="loading-text">Création de votre image en cours...</p>
            <p class="text-gray-400 mt-2 text-sm">Cette opération peut prendre quelques secondes</p>
        </div>
    `;
}

function displayImage(imageUrl) {
    // Échapper les caractères spéciaux
    const safeUrl = imageUrl.replace(/'/g, "\\'");
    
    imageContainerEl.innerHTML = `
        <div class="image-result">
            <img src="${imageUrl}" alt="Image générée" class="generated-image" style="opacity: 1;">
            <div class="image-actions mt-4">
                <button class="btn-icon" onclick="downloadImage('${safeUrl}')">
                    <i class="fas fa-download mr-2"></i> Télécharger
                </button>
            </div>
        </div>
    `;
}


async function downloadImage(imageUrl) {
    try {
        showSuccess('📥 Préparation du téléchargement...');
        
        // Récupérer l'image en tant que blob
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        
        // Créer une URL locale pour le blob
        const blobUrl = window.URL.createObjectURL(blob);
        
        // Générer un nom de fichier
        const prompt = userDescriptionEl.value || 'image';
        const cleanPrompt = prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_');
        const filename = `imagenlab_${cleanPrompt}_${Date.now()}.png`;
        
        // Créer un lien de téléchargement
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        
        // Déclencher le téléchargement
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Nettoyer l'URL blob après un court délai
        setTimeout(() => window.URL.revokeObjectURL(blobUrl), 100);
        
        showSuccess('✅ Téléchargement lancé !');
        
    } catch (error) {
        console.error('Erreur téléchargement:', error);
        showError('❌ Impossible de télécharger l\'image');
        
        // Fallback : ouvrir dans un nouvel onglet
        window.open(imageUrl, '_blank');
        showSuccess('✅ Image ouverte dans un nouvel onglet');
    }
}


function saveToHistory(prompt, imageUrl) {
    const conversation = {
        id: Date.now(),
        prompt: prompt,
        imageUrl: imageUrl,
        timestamp: new Date().toLocaleString()
    };
    
    conversationHistory.unshift(conversation);
    
    // Limiter à 10 conversations
    if (conversationHistory.length > 10) {
        conversationHistory.pop();
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem('imagenlab-history', JSON.stringify(conversationHistory));
}

function saveToGallery(imageUrl, prompt) {
    const image = {
        id: Date.now(),
        imageUrl: imageUrl,
        prompt: prompt,
        timestamp: new Date().toLocaleString()
    };
    
    imageHistory.unshift(image);
    
    // Limiter à 20 images
    if (imageHistory.length > 20) {
        imageHistory.pop();
    }
    
    // Sauvegarder dans localStorage
    localStorage.setItem('imagenlab-gallery', JSON.stringify(imageHistory));
}

function loadHistory() {
    const historyContent = document.getElementById('historyContent');
    historyContent.innerHTML = '';
    
    if (conversationHistory.length === 0) {
        historyContent.innerHTML = '<p class="text-gray-400 text-center py-8">Aucune conversation dans l\'historique</p>';
        return;
    }
    
    conversationHistory.forEach(conversation => {
        const conversationEl = document.createElement('div');
        conversationEl.className = 'bg-gray-800 p-4 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors';
        conversationEl.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <p class="text-sm text-gray-300">${conversation.timestamp}</p>
                <button class="text-purple-500 hover:text-purple-400" onclick="useHistoryPrompt('${conversation.id}')">
                    <i class="fas fa-redo"></i>
                </button>
            </div>
            <p class="mb-2 line-clamp-2">${conversation.prompt}</p>
            <div class="flex justify-end">
                <button class="text-sm bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded" onclick="viewHistoryImage('${conversation.id}')">
                    Voir l'image
                </button>
            </div>
        `;
        
        historyContent.appendChild(conversationEl);
    });
}

function loadGallery() {
    const galleryContent = document.getElementById('galleryContent');
    galleryContent.innerHTML = '';
    
    if (imageHistory.length === 0) {
        galleryContent.innerHTML = '<p class="text-gray-400 text-center py-8 col-span-3">Aucune image dans la bibliothèque</p>';
        return;
    }
    
    imageHistory.forEach(image => {
        const imageEl = document.createElement('div');
        imageEl.className = 'cursor-pointer group';
        imageEl.innerHTML = `
            <div class="relative overflow-hidden rounded-lg">
                <img src="${image.imageUrl}" alt="Image générée" class="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300">
                <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
                    <button class="opacity-0 group-hover:opacity-100 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm transition-opacity duration-300" onclick="viewGalleryImage('${image.id}')">
                        Voir
                    </button>
                </div>
            </div>
            <p class="text-xs text-gray-400 mt-1 truncate">${image.timestamp}</p>
        `;
        
        galleryContent.appendChild(imageEl);
    });
}

// Fonctions pour utiliser l'historique
function useHistoryPrompt(conversationId) {
    const conversation = conversationHistory.find(c => c.id == conversationId);
    if (conversation) {
        userDescriptionEl.value = conversation.prompt;
        showStep(1);
        showSuccess('Prompt chargé depuis l\'historique');
    }
}

function viewHistoryImage(conversationId) {
    const conversation = conversationHistory.find(c => c.id == conversationId);
    if (conversation) {
        currentImageUrl = conversation.imageUrl;
        displayImage(conversation.imageUrl);
        showStep(3);
    }
}

function viewGalleryImage(imageId) {
    const image = imageHistory.find(i => i.id == imageId);
    if (image) {
        currentImageUrl = image.imageUrl;
        displayImage(image.imageUrl);
        showStep(3);
    }
}


restartBtn.addEventListener('click', () => {
    userDescriptionEl.value = '';
    finalPromptEl.value = '';
    finalPromptOriginalEl.value = '';
    charCountEl.textContent = '0 / 500';
    promptSuggestionsEl.innerHTML = '';
    imageContainerEl.innerHTML = '';
    
    // Cacher l'épinglette
    document.getElementById('imageTitlePin').classList.add('hidden');
    
    // Réinitialiser les sections
    improvementChoice.classList.remove('hidden');
    suggestionsSection.classList.add('hidden');
    originalPromptSection.classList.add('hidden');
    
    showStep(1);
    showSuccess('🔄 Nouvelle création !');
});


// Charger l'historique depuis localStorage
document.addEventListener('DOMContentLoaded', () => {
    const savedHistory = localStorage.getItem('imagenlab-history');
    const savedGallery = localStorage.getItem('imagenlab-gallery');
    
    if (savedHistory) {
        conversationHistory = JSON.parse(savedHistory);
    }
    
    if (savedGallery) {
        imageHistory = JSON.parse(savedGallery);
    }
    
    // État initial - sidebar ouverte
    openSidebarBtn.classList.add('hidden');
    showStep(1);
});