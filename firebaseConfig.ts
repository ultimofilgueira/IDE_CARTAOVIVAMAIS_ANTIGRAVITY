import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Configuração do Projeto: Carta Viva Mais
const firebaseConfig = {
  apiKey: "AIzaSyDbRlBLwKb1DKN6M4CGah3-XrKKqORpHxc",
  authDomain: "cartaovivamais-d8a21.firebaseapp.com",
  projectId: "cartaovivamais-d8a21",
  storageBucket: "cartaovivamais-d8a21.firebasestorage.app",
  messagingSenderId: "889993858256",
  appId: "1:889993858256:web:9af4df7a5fbac5fb79e2d5",
  measurementId: "G-TQBJ823S36"
};

// Inicializa o Firebase (padrão Singleton para evitar reinicialização)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Exporta os serviços para uso no app
export const auth = getAuth(app);

// NOTA: getFirestore(app) conecta automaticamente ao banco de dados '(default)'.
// Se você quiser conectar ao 'datacartaovivamais', teria que usar: getFirestore(app, 'datacartaovivamais')
export const db = getFirestore(app);

// Log para confirmação em ambiente de desenvolvimento
if ((import.meta as any).env?.DEV) {
  console.log(`[Firebase] Conectado ao Projeto: ${firebaseConfig.projectId}`);
  console.log(`[Firebase] Banco de Dados Firestore: (default)`);
}

export const storage = getStorage(app);