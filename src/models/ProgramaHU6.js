import { DataTypes as D } from 'sequelize';
import db from '../config/database.js';
const fk = (model) => ({type:D.INTEGER,allowNull:false,references:{model,key:'id'},onDelete:'RESTRICT'});
export const Programa = db.define('programa_hu6',{edicionId:{...fk('ediciones'),primaryKey:true},publicado:{type:D.BOOLEAN,defaultValue:false,allowNull:false}},{tableName:'programas_hu6'});
export const Sesion = db.define('sesion_hu6',{edicionId:fk('ediciones'),ejeId:fk('ejes_tematicos'),nombre:{type:D.STRING(150),allowNull:false},fecha:{type:D.DATEONLY,allowNull:false},horaInicio:{type:D.STRING(5),allowNull:false},horaFin:{type:D.STRING(5),allowNull:false},sala:{type:D.STRING(80),allowNull:false},moderador:{type:D.STRING(150),allowNull:false}},{tableName:'sesiones_hu6'});
export const Asignacion = db.define('asignacion_hu6',{sesionId:fk('sesiones_hu6'),trabajoId:{...fk('trabajos'),unique:true},orden:{type:D.INTEGER,allowNull:false}},{tableName:'asignaciones_hu6',indexes:[{unique:true,fields:['sesionId','orden']}]});
