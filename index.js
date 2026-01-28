import express, { response } from "express"
import mysql from "mysql"
import cors from "cors"
import { configDB } from "./configDB.js"
const db = mysql.createConnection(configDB)
const app = express()



app.use(cors())
app.use(express.json())

const port = 8000

app.get("/restaurant/categories", (req, resp)=>{
    const sql = "SELECT * FROM categories order by name"
    db.query(sql, (error, result)=>{
        if (error) {
            console.log(error);
            resp.status(500).json({error:"Adatbázis hiba !!!"})
        }else {
            resp.status(200).send(result)
        }
    })
})

app.get("/restaurant/foodsByCateg/:categId", (req, resp)=>{
    const {categId} = req.params
    const sql = "SELECT foods.id, foods.title, foods.photo, foods.price, categories.name as categ_name FROM foods, categories where foods.categId = categories.id and categories.id = ?;"
    const values = [categId]
    db.query(sql, values, (error, result)=>{
        if (error) {
            console.log(error);
            resp.status(500).json({error:"Adatbázis hiba !!!"})
        }else {
            resp.status(200).send(result)
        }
    })
})

app.get("/restaurant/foodsBySearch/:searchedWord", (req, resp)=>{
    const {searchedWord} = req.params
    const sql = "SELECT foods.title, foods.photo, foods.price, categories.name as categ_name FROM foods, categories where foods.categId = categories.id AND INSTR(foods.title, ?) > 0 ORDER by foods.title;"
    const values = [searchedWord]
    db.query(sql, values, (error, result)=>{
        if (error) {
            console.log(error);
            resp.status(500).json({error:"Adatbázis hiba !!!"})
        }else {
            resp.status(200).send(result)
        }
    })
})

app.put("/restaurant/food/:id", (req, resp)=>{
    const {price} = req.body
    if (!price) {
        return resp.status(400).json({error:"Nincs megadva az összes attribútum"})
    }
    const {id} = req.params
    const sql = "UPDATE foods SET price=? WHERE foods.id = ?;"
    const values = [price, id]
    console.log(price, id);
    
    db.query(sql, values, (error, result)=>{
        if (error) {
            console.log(error);
            resp.status(500).json({error:"Adatbázis hiba !!!"})
        }else if (result.affectedRows == 0) {
            resp.status(404).json({error:"A megadott könyv (id) nem létezik"})
        }
        else {
            return resp.status(200).json({msg:"Sucesfull"})
        }
    })
})

app.post("/restaurant/categories", (req, resp)=>{
    const {name, photo, descr} = req.body
    if (!name || !photo || !descr) {
        return resp.status(400).json({error:"Nincs megadva az összes attribútum"})
    }
    const sql = "INSERT INTO categories (name, photo, descr) VALUES (?,?,?);"
    const values = [name, photo, descr]
    db.query(sql, values, (error, result)=>{
        if (error) {
            console.log(error);
            resp.status(500).json({error:"Adatbázis hiba !!!"})
        }else {
            resp.status(201).send({msg:"Sucesful!"})

        }
    })
})

app.listen(port,()=>console.log(`A szerver hallgatózik a ${port} porton`))