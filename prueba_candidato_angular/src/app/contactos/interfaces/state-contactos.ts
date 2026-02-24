import { Contacto } from "./contactos";

export interface StateContacto {
    contactos: Contacto[];
    loading:   boolean;
}