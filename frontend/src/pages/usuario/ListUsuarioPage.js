import './ListUsuarioPage.css'
import { createHeader } from '../../shared/Header.js'
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Usuário';

class ListUsuarioPage extends HTMLElement {
    connectedCallback() {
        if (!isAuthenticated()) {
            document.querySelector('ion-router').push('/login', 'root');
            return;
        }
        this.classList.add('ion-page');
        const cabecalho = createHeader(pageName);
        this.innerHTML = `
            ${cabecalho}
            <ion-content>
                <div class="list-usuario"></div>
                <div class="ion-padding">
                    <ion-button expand="block" id="btn-novo-usuario">
                        <ion-icon name="add-circle" slot="start" style="margin-right: 8px;"></ion-icon>
                        Novo Usuário
                    </ion-button>
                </div>
            </ion-content>
        `;
        this.querySelector('#logout-btn')
        .addEventListener('click', logout);
        this.querySelector('#btn-novo-usuario')
        .addEventListener('click', () => {
            document.querySelector('ion-router').push('/usuario/create', 'forward');
        });

        this.carregarUsuarios();
    }

    async carregarUsuarios() {
        try {
            const usuarios = await api.get('/usuario');
            this.renderUsuarios(usuarios);
        } catch (error) {
            const container = this.querySelector('.list-usuario');
            container.innerHTML = '<p>Erro ao carregar usuários</p>';
        }
    }

    renderUsuarios(usuarios) {
        const container = this.querySelector(".list-usuario");

        if (usuarios.length === 0) {
            container.innerHTML = '<p> Nenhum usuario encontrado </p>'
            return;
        }
        
        const usuarioItems = usuarios.map(usuario => `
            <ion-item>
                <ion-label>
                <h2 style="display: flex; align-items: center; gap: 8px;">
                    <ion-icon
                    name="${usuario.perfil == 0 ? 'restaurant' : 'person'}"
                    color="${usuario.perfil == 0 ? 'primary' : 'secondary'}"
                    style="flex-shrink: 0;"
                    ></ion-icon>
                    <span>${usuario.nome}</span>
                </h2>
                <p>${usuario.usuario}</p>
                </ion-label>

                <ion-buttons slot="end">
                <ion-button fill="clear" class="btn-edit" data-id="${usuario.id}">
                    <ion-icon slot="icon-only" name="create-outline"></ion-icon>
                </ion-button>
                <ion-button fill="clear" color="danger" class="btn-delete" data-id="${usuario.id}">
                    <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                </ion-button>
                </ion-buttons>
            </ion-item>
            `).join('');
    
        container.innerHTML = `<ion-list>${usuarioItems}</ion-list>`;

        container.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                document.querySelector('ion-router').push(`/usuario/edit/${id}`, 'forward');
            });
        });

        container.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const confirmAlert = document.createElement('ion-alert');
                confirmAlert.header = 'Confirmar exclusão';
                confirmAlert.message = 'Tem certeza que deseja excluir este usuário?';
                confirmAlert.buttons = [
                    { text: 'Cancelar', role: 'cancel' },
                    {
                        text: 'Excluir',
                        role: 'destructive',
                        handler: async () => {
                            try {
                                await api.delete('/usuario/' + id);
                                const toast = document.createElement('ion-toast');
                                toast.message = 'Usuário excluído com sucesso!';
                                toast.color = 'success';
                                toast.duration = 2000;
                                toast.position = 'bottom';
                                document.body.appendChild(toast);
                                await toast.present();
                                this.carregarUsuarios();
                            } catch (error) {
                                const toast = document.createElement('ion-toast');
                                toast.message = error.message || 'Erro ao excluir usuário';
                                toast.color = 'danger';
                                toast.duration = 3000;
                                toast.position = 'bottom';
                                document.body.appendChild(toast);
                                await toast.present();
                            }
                        }
                    }
                ];
                document.body.appendChild(confirmAlert);
                await confirmAlert.present();
            });
        });
    }
}

customElements.define('list-usuario-page', ListUsuarioPage);