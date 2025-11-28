const StatusBadge = {
    name: 'StatusBadge',
    props: {
        qty: {
            type: Number,
            required: true
        },
        safety: {
            type: Number,
            required: true
        }
    },
    computed: {

        status() {
            if (this.qty === 0) {
                return {
                    label: 'Kosong',
                    class: 'badge-danger',
                    icon: 'alert-circle'
                };
            } else if (this.qty <= this.safety) {
                return {
                    label: 'Menipis',
                    class: 'badge-warning',
                    icon: 'alert-triangle'
                };
            } else {
                return {
                    label: 'Aman',
                    class: 'badge-success',
                    icon: 'check-circle'
                };
            }
        }
    },
    template: `
        <span :class="['badge', status.class]">
            {{ status.label }}
        </span>
    `,
    mounted() {

        this.$nextTick(() => {
            lucide.createIcons();
        });
    },
    updated() {

        this.$nextTick(() => {
            lucide.createIcons();
        });
    }
};