export interface Cliente {
    id: string,
    numeroDocumento: string,
    estadoAprobacion: number | undefined,
    esAnonimo: boolean,
    email: string,
    created_at: Date | undefined
}