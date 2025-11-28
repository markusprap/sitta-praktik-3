const OrderForm = {
    name: 'OrderForm',
    props: {
        paketList: {
            type: Array,
            required: true
        },
        pengirimanList: {
            type: Array,
            required: true
        },
        nextDoNumber: {
            type: String,
            required: true
        }
    },
    emits: ['submit'],
    data() {
        return {
            form: {
                nomorDO: '',
                nim: '',
                nama: '',
                paket: '',
                ekspedisi: '',
                tanggalKirim: ''
            },
            errors: {},
            selectedPaket: null
        };
    },
    computed: {

        totalHarga() {
            if (!this.selectedPaket) return 0;
            return this.selectedPaket.harga;
        },


        paketDetail() {
            if (!this.selectedPaket) return null;
            return {
                nama: this.selectedPaket.nama,
                isi: this.selectedPaket.isi,
                harga: this.selectedPaket.harga
            };
        }
    },
    watch: {

        'form.paket'(newVal) {
            if (newVal) {
                this.selectedPaket = this.paketList.find(p => p.kode === newVal);
            } else {
                this.selectedPaket = null;
            }
        },


        nextDoNumber: {
            immediate: true,
            handler(newVal) {
                this.form.nomorDO = newVal;
            }
        }
    },
    methods: {

        validateForm() {
            const errors = {};

            if (!this.form.nim) errors.nim = 'NIM wajib diisi';
            if (!this.form.nama) errors.nama = 'Nama wajib diisi';
            if (!this.form.paket) errors.paket = 'Paket wajib dipilih';
            if (!this.form.ekspedisi) errors.ekspedisi = 'Ekspedisi wajib dipilih';
            if (!this.form.tanggalKirim) errors.tanggalKirim = 'Tanggal kirim wajib diisi';


            if (this.form.tanggalKirim) {
                const selectedDate = new Date(this.form.tanggalKirim);
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (selectedDate < today) {
                    errors.tanggalKirim = 'Tanggal kirim tidak boleh di masa lalu';
                }
            }

            this.errors = errors;
            return Object.keys(errors).length === 0;
        },


        handleSubmit() {
            if (!this.validateForm()) return;


            const orderData = {
                nomorDO: this.form.nomorDO,
                nim: this.form.nim,
                nama: this.form.nama,
                paket: this.form.paket,
                ekspedisi: this.form.ekspedisi,
                tanggalKirim: this.form.tanggalKirim,
                total: this.totalHarga,
                status: 'Dalam Perjalanan',
                perjalanan: [
                    {
                        waktu: new Date().toISOString(),
                        keterangan: 'Order dibuat dan siap dikirim'
                    }
                ]
            };

            this.$emit('submit', orderData);



        },


        resetForm() {
            this.form = {
                nomorDO: this.nextDoNumber,
                nim: '',
                nama: '',
                paket: '',
                ekspedisi: '',
                tanggalKirim: ''
            };
            this.errors = {};
            this.selectedPaket = null;
        },


        formatCurrency(amount) {
            return API.formatCurrency(amount);
        },


        getTodayDate() {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
    },
    mounted() {

        this.form.nomorDO = this.nextDoNumber;

        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    updated() {
        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    template: `
        <div class="order-form-container">
            <form @submit.prevent="handleSubmit">
                <!-- Nomor DO (Auto-generated, Read-only) -->
                <div class="form-group">
                    <label class="form-label">Nomor DO</label>
                    <input
                        v-model="form.nomorDO"
                        type="text"
                        class="form-input"
                        readonly
                        style="background: var(--color-neutral-100); cursor: not-allowed;"
                    >
                    <span class="form-hint">Nomor DO di-generate otomatis</span>
                </div>

                <!-- NIM -->
                <div class="form-group">
                    <label class="form-label required">NIM</label>
                    <input
                        v-model="form.nim"
                        type="text"
                        class="form-input"
                        :class="{ error: errors.nim }"
                        placeholder="Contoh: 123456789"
                    >
                    <span v-if="errors.nim" class="form-error">{{ errors.nim }}</span>
                </div>

                <!-- Nama -->
                <div class="form-group">
                    <label class="form-label required">Nama</label>
                    <input
                        v-model="form.nama"
                        type="text"
                        class="form-input"
                        :class="{ error: errors.nama }"
                        placeholder="Contoh: Rina Wulandari"
                    >
                    <span v-if="errors.nama" class="form-error">{{ errors.nama }}</span>
                </div>

                <!-- Paket Bahan Ajar -->
                <div class="form-group">
                    <label class="form-label required">Paket Bahan Ajar</label>
                    <select v-model="form.paket" class="form-select" :class="{ error: errors.paket }">
                        <option value="">Pilih Paket</option>
                        <option v-for="paket in paketList" :key="paket.kode" :value="paket.kode">
                            {{ paket.nama }} - {{ formatCurrency(paket.harga) }}
                        </option>
                    </select>
                    <span v-if="errors.paket" class="form-error">{{ errors.paket }}</span>

                    <!-- Detail Paket (muncul setelah dipilih) -->
                    <div v-if="paketDetail" class="paket-detail">
                        <h4>
                            <i data-lucide="package"></i>
                            Detail Paket
                        </h4>
                        <div class="detail-grid">
                            <div>
                                <label>Nama Paket:</label>
                                <strong>{{ paketDetail.nama }}</strong>
                            </div>
                            <div>
                                <label>Isi Paket:</label>
                                <ul>
                                    <li v-for="item in paketDetail.isi" :key="item">{{ item }}</li>
                                </ul>
                            </div>
                            <div>
                                <label>Total Harga:</label>
                                <strong class="currency" style="color: var(--color-primary); font-size: var(--font-size-lg);">
                                    {{ formatCurrency(paketDetail.harga) }}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Ekspedisi -->
                <div class="form-group">
                    <label class="form-label required">Ekspedisi</label>
                    <select v-model="form.ekspedisi" class="form-select" :class="{ error: errors.ekspedisi }">
                        <option value="">Pilih Ekspedisi</option>
                        <option v-for="pengiriman in pengirimanList" :key="pengiriman.kode" :value="pengiriman.kode">
                            {{ pengiriman.nama }}
                        </option>
                    </select>
                    <span v-if="errors.ekspedisi" class="form-error">{{ errors.ekspedisi }}</span>
                </div>

                <!-- Tanggal Kirim -->
                <div class="form-group">
                    <label class="form-label required">Tanggal Kirim</label>
                    <input
                        v-model="form.tanggalKirim"
                        type="date"
                        class="form-input"
                        :class="{ error: errors.tanggalKirim }"
                        :min="getTodayDate()"
                    >
                    <span v-if="errors.tanggalKirim" class="form-error">{{ errors.tanggalKirim }}</span>
                    <span v-else class="form-hint">Tanggal tidak boleh di masa lalu</span>
                </div>



                <!-- Form Actions -->
                <div class="form-actions" style="display: flex; gap: var(--spacing-md); justify-content: flex-end; margin-top: var(--spacing-xl);">
                    <button type="button" class="btn btn-secondary" @click="resetForm">
                        <i data-lucide="rotate-ccw"></i>
                        Reset
                    </button>
                    <button type="submit" class="btn btn-success">
                        <i data-lucide="send"></i>
                        Submit Order
                    </button>
                </div>
            </form>
        </div>
    `
};