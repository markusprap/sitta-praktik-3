const { createApp } = Vue;

const app = createApp({
    components: {
        StockTable,
        DoTracking,
        OrderForm,
        AppModal
    },
    data() {
        return {

            userName: 'Mahasiswa',


            currentTab: 'stock',


            tabs: [
                { id: 'stock', label: 'Stok Bahan Ajar', icon: 'package' },
                { id: 'tracking', label: 'Tracking DO', icon: 'truck' }
            ],


            stockData: [],
            trackingData: [],
            paketList: [],
            upbjjList: [],
            kategoriList: [],
            pengirimanList: [],
            nextDONumber: '',


            modal: {
                show: false,
                title: '',
                content: '',
                type: 'info',
                onConfirm: null,
                onClose: null
            },
            showOrderModal: false,
            orderFormKey: 0,


            isLoading: true
        };
    },
    methods: {

        async loadData() {
            try {
                this.isLoading = true;


                const [stock, tracking, paket, upbjj, kategori, pengiriman, nextDO] = await Promise.all([
                    API.getStok(),
                    API.getTracking(),
                    API.getPaket(),
                    API.getUpbjjList(),
                    API.getKategoriList(),
                    API.getPengirimanList(),
                    API.getNextDONumber()
                ]);


                this.stockData = stock;
                this.trackingData = tracking;
                this.paketList = paket;
                this.upbjjList = upbjj;
                this.kategoriList = kategori;
                this.pengirimanList = pengiriman;
                this.nextDONumber = nextDO;

                this.isLoading = false;
            } catch (error) {
                console.error('Error loading data:', error);
                this.isLoading = false;
                this.showModal({
                    title: 'Error',
                    content: '<p>Gagal memuat data. Silakan refresh halaman.</p>',
                    type: 'info'
                });
            }
        },


        handleCreateStock(data) {

            const exists = this.stockData.find(item => item.kode === data.kode);
            if (exists) {
                this.showModal({
                    title: 'Gagal',
                    content: `<p>Kode <strong>${data.kode}</strong> sudah ada! Gunakan kode lain.</p>`,
                    type: 'info'
                });
                return;
            }


            this.stockData.push(data);


            this.showModal({
                title: 'Berhasil',
                content: `<p>Bahan ajar <strong>${data.kode} - ${data.judul}</strong> berhasil ditambahkan!</p>`,
                type: 'info'
            });
        },


        handleUpdateStock(data) {
            const index = this.stockData.findIndex(item => item.kode === data.kode);
            if (index !== -1) {

                this.stockData[index] = data;

                this.showModal({
                    title: 'Berhasil',
                    content: `<p>Bahan ajar <strong>${data.kode} - ${data.judul}</strong> berhasil diupdate!</p>`,
                    type: 'info'
                });
            }
        },


        handleDeleteStock(data) {
            const index = this.stockData.findIndex(item => item.kode === data.kode);
            if (index !== -1) {

                this.stockData.splice(index, 1);

                this.showModal({
                    title: 'Berhasil',
                    content: `<p>Bahan ajar <strong>${data.kode} - ${data.judul}</strong> berhasil dihapus!</p>`,
                    type: 'info'
                });
            }
        },


        handleSubmitOrder(orderData) {

            this.showOrderModal = false;

            this.showModal({
                title: 'Konfirmasi Order',
                content: `
                    <p>Apakah Anda yakin ingin membuat order ini?</p>
                    <div style="margin-top: 1rem; padding: 1rem; background: var(--color-neutral-50); border-radius: var(--radius-md);">
                        <strong>Detail:</strong><br>
                        NIM: ${orderData.nim}<br>
                        Nama: ${orderData.nama}<br>
                        Paket: ${orderData.paket}<br>
                        Total: ${API.formatCurrency(orderData.total)}
                    </div>
                `,
                type: 'confirm-success',
                onConfirm: () => {
                    this.processOrder(orderData);
                },
                onClose: () => {

                    this.showOrderModal = true;
                }
            });
        },


        async processOrder(orderData) {

            this.trackingData.push(orderData);


            this.nextDONumber = await API.getNextDONumber();


            this.orderFormKey++;


            this.showModal({
                title: 'Order Berhasil Dibuat',
                content: `
                    <p>Delivery Order <strong>${orderData.nomorDO}</strong> berhasil dibuat!</p>
                    <p>Silakan cek tab <strong>Tracking DO</strong> untuk melihat status pengiriman.</p>
                `,
                type: 'info',
                onConfirm: () => {

                    this.currentTab = 'tracking';
                    this.closeModal();
                }
            });
        },


        handleOpenOrderModal() {
            this.showOrderModal = true;
        },


        showModal({ title, content, type = 'info', onConfirm = null, onClose = null }) {
            this.modal = {
                show: true,
                title,
                content,
                type,
                onConfirm: onConfirm || this.closeModal,
                onClose
            };
        },


        closeModal() {
            this.modal.show = false;

            if (this.modal.onClose) {
                this.modal.onClose();
            }
        }
    },
    async mounted() {

        await this.loadData();


        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    updated() {

        this.$nextTick(() => {
            lucide.createIcons();
        });
    }
});


app.mount('#app');