import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { formatCPF, validateCPF } from '../utils/validators';

export const Register: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [cpf, setCpf] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatCPF(e.target.value);
        setCpf(formatted);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validação de CPF
        if (!validateCPF(cpf)) {
            setError("O CPF informado é inválido. Verifique os números e tente novamente.");
            return;
        }

        setIsLoading(true);
        
        try {
            await register({
                name,
                email,
                cpf
            }, password);
            
            alert("Cadastro realizado com sucesso! Bem-vindo ao Viva Mais.");
            navigate('/plans'); // Redireciona para planos após cadastro
        } catch (err: any) {
            setError(err.message || "Erro ao criar conta.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#a6d6e6]/20 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-[#a6d6e6]/50">
                <h2 className="text-2xl font-bold text-[#134a79] mb-6 text-center">Crie sua conta Viva Mais</h2>
                
                {error && (
                    <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-4 text-center border border-red-200 font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nome Completo</label>
                        <input 
                            required 
                            type="text" 
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-[#fc709f] focus:border-[#fc709f] bg-white text-gray-900"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">CPF</label>
                        <input 
                            required 
                            type="text" 
                            placeholder="000.000.000-00"
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-[#fc709f] focus:border-[#fc709f] bg-white text-gray-900"
                            value={cpf}
                            onChange={handleCpfChange}
                            maxLength={14}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input 
                            required 
                            type="email" 
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-[#fc709f] focus:border-[#fc709f] bg-white text-gray-900"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Senha</label>
                        <input 
                            required 
                            type="password" 
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-[#fc709f] focus:border-[#fc709f] bg-white text-gray-900"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                        />
                        <p className="text-xs text-gray-400 mt-1">Mínimo de 6 caracteres</p>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-[#fc709f] text-white py-3 rounded-lg font-semibold hover:bg-[#e05080] transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Verificando dados...' : 'Finalizar Cadastro'}
                    </button>
                </form>
            </div>
        </div>
    );
};