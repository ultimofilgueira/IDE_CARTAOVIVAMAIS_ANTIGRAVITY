import { LoginCredentials, User, UserRole, SubscriptionStatus } from '../types';
import { auth, db } from '../firebaseConfig';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<User> => {
    try {
      // 1. Autenticar no Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, credentials.email, credentials.password || '');
      const uid = userCredential.user.uid;

      // 2. Buscar dados adicionais no Firestore (Role, Nome, CPF, Assinatura)
      const userDocRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // Se o usuário existe no Auth mas não no Firestore (inconsistência)
        throw new Error('Conta encontrada, mas o perfil de usuário não existe no banco de dados.');
      }

      const userData = userDoc.data() as User;

      // --- SUPER ADMIN AUTO-PROMOTE ---
      // Se for o seu email principal, força a atualização para ADMIN no banco de dados
      if (userData.email === 'ultimocampos@gmail.com' && userData.role !== UserRole.ADMIN) {
          console.log("⚡ Super Admin detectado. Atualizando permissões...");
          userData.role = UserRole.ADMIN;
          await updateDoc(userDocRef, { role: UserRole.ADMIN });
      }
      // --------------------------------

      // 3. Verificar Role (se solicitado)
      // Se o usuário tentar logar como Admin mas for Client no banco, bloqueia.
      if (credentials.role && userData.role !== credentials.role) {
         // Exceção: Se for o admin geral (agora atualizado) permite
         if (userData.role === UserRole.ADMIN) {
             // Admin pode acessar tudo
         } else {
             throw new Error(`Esta conta não possui perfil de ${credentials.role}`);
         }
      }

      return userData;
    } catch (error: any) {
      console.error("Login Service Error:", error);
      
      const errorCode = error.code;
      const errorMessage = error.message || '';

      if (
        errorCode === 'auth/invalid-credential' || 
        errorCode === 'auth/user-not-found' || 
        errorCode === 'auth/wrong-password' ||
        errorCode === 'auth/invalid-login-credentials' ||
        errorMessage.includes('auth/invalid-credential')
      ) {
        throw new Error('Email ou senha incorretos.');
      }
      
      if (errorCode === 'auth/too-many-requests') {
        throw new Error('Muitas tentativas falhas. Tente novamente mais tarde.');
      }

      // Se já for uma mensagem tratada manualmente (sem code), relança
      if (!errorCode && errorMessage) {
        throw new Error(errorMessage);
      }
      
      throw new Error('Erro desconhecido ao realizar login.');
    }
  },

  register: async (userData: Partial<User>, password: string): Promise<User> => {
    try {
      // 1. Criar usuário no Auth
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email!, password);
      const uid = userCredential.user.uid;

      // 2. Preparar objeto do usuário
      const newUser: User = {
        id: uid, // O ID do usuário agora é o UID do Firebase
        name: userData.name || 'Usuário',
        email: userData.email!,
        cpf: userData.cpf || '',
        role: UserRole.CLIENT, // Padrão é cliente
        status: SubscriptionStatus.INACTIVE,
        photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&background=random`,
        createdAt: new Date().toISOString()
      };

      // 3. Salvar no Firestore
      await setDoc(doc(db, 'users', uid), newUser);

      return newUser;
    } catch (error: any) {
      console.error("Register Error:", error);
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Este email já está em uso. Tente fazer login.');
      }
      if (error.code === 'auth/weak-password') {
        throw new Error('A senha deve ter pelo menos 6 caracteres.');
      }
      throw new Error('Erro ao criar conta. Tente novamente.');
    }
  },

  logout: async (): Promise<void> => {
    await signOut(auth);
  },

  getUserByCpf: async (cpf: string): Promise<User | null> => {
    const usersRef = collection(db, 'users');
    // Busca simples pelo campo CPF
    const q = query(usersRef, where("cpf", "==", cpf));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    // Retorna o primeiro encontrado
    return querySnapshot.docs[0].data() as User;
  }
};