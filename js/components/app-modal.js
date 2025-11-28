const AppModal = {
    name: 'AppModal',
    props: {
        show: {
            type: Boolean,
            default: true
        },
        title: {
            type: String,
            required: true
        },
        type: {
            type: String,
            default: 'info',
            validator: (value) => ['info', 'confirm', 'form', 'confirm-success'].includes(value)
        }
    },
    emits: ['close', 'confirm'],
    methods: {
        handleClose() {
            this.$emit('close');
        },
        handleConfirm() {
            this.$emit('confirm');
        },
        handleOverlayClick(event) {

            if (event.target === event.currentTarget) {
                this.handleClose();
            }
        },
        handleEscKey(event) {

            if (this.show && event.key === 'Escape') {
                this.handleClose();
            }
        }
    },
    mounted() {

        document.addEventListener('keydown', this.handleEscKey);


        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    beforeUnmount() {

        document.removeEventListener('keydown', this.handleEscKey);
    },
    template: `
        <teleport to="body">
            <div class="modal-overlay" v-show="show" @click="handleOverlayClick">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">{{ title }}</h3>
                        <button class="modal-close" @click="handleClose">
                            <i data-lucide="x"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <slot></slot>
                    </div>
                    <div class="modal-footer" v-if="['confirm', 'form', 'confirm-success'].includes(type)">
                        <button class="btn btn-secondary" @click="handleClose">
                            <i data-lucide="x"></i>
                            Batal
                        </button>
                        <button
                            :class="['btn', (type === 'form' || type === 'confirm-success') ? 'btn-success' : 'btn-danger']"
                            @click="handleConfirm"
                        >
                            <i :data-lucide="(type === 'form' || type === 'confirm-success') ? 'check' : 'trash-2'"></i>
                            {{ type === 'form' ? 'Simpan' : (type === 'confirm-success' ? 'Proses' : 'Hapus') }}
                        </button>
                    </div>
                </div>
            </div>
        </teleport>
    `
};