import { Entidad } from "../../entidades/interfaces/entidad";

export interface Contacto {
    id:               number;
    nombre:           string;
    email:            string;
    telefono:         string;
    direccion:        string;
    notas:            string;
    identificacion:   string;
    entidad_id:       number;
    fecha_nacimiento: string;
    entidad?:         Entidad;
    created_at?:      Date;
    updated_at?:      Date;
}