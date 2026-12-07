/**
 * @provisional Modelo provisório de Usuário aguardando confirmação de DTOs pelo backend Spring Boot.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CLIENT' | 'STUDENT' | 'SUPERVISOR' | 'ADMIN';
  avatarUrl?: string;
  phone?: string;
  cpf?: string;
  institution?: {
    university: string;
    course: string;
  };
}
