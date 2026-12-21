import express from 'express';
import { MongoClient, ObjectId, BSON } from 'mongodb';
import { readFile } from 'fs/promises';
import fs from 'node:fs/promises';

const router = express.Router();
export default router;

const client = new MongoClient('mongodb://localhost:27017');

const db = client.db('board');
const games = db.collection('games');

export const UPLOADS_FOLDER = './uploads';

export async function uploadDocuments() {
    let dataFileName = 'principalEntity.json';
    let currentSourceFilePath = import.meta.url;
    let absoluteDataFilePath = new URL(dataFileName, currentSourceFilePath);
    const gamesAsString = await readFile(absoluteDataFilePath, 'utf8');
    const gamesAsObjects = BSON.EJSON.parse(gamesAsString); // $oid -> ObjectId, $date -> Date
    await games.insertMany(gamesAsObjects);
    const originCover = './public/photos/cover';
    const originScene = './public/photos/scene';
    await fs.cp(originCover, UPLOADS_FOLDER, { recursive: true });
    await fs.cp(originScene, UPLOADS_FOLDER, { recursive: true });
}


export async function initDatabase() {
    try {
        const count = await games.countDocuments();

        if (count === 0) {
            await uploadDocuments();
        }

    } catch (error) {
        console.error('Error while initializing the database:', error);
    }
}


export async function addGame(game) {

    return await games.insertOne(game);
}

export async function updateGameById(id, params) {
   return await games.updateOne(
    { _id: new ObjectId(id) },                 // searches the element
    { $set: params }     // modifies it
    )
}

export async function deleteGame(id){

    return await games.findOneAndDelete({ _id: new ObjectId(id) });
}

export async function getGames() {

    return await games.find().toArray();
}

export async function getGame(id) {

    let game = await games.findOne({ _id: new ObjectId(id) });
    
    game.reviews?.map((x) => {
        const date = new Date(x.date_publication)
        x.formatted_date = date.toLocaleDateString();
    })

    return game
}

export async function getGameByTitle(title){

    return await games.findOne({ title: title });
}

export async function countWithFilter(filter) {

    return await games.countDocuments(filter) || 1;

}

export async function getPageWithFilter(sk, lm, filter) {

    return await games.find(filter)
        .project({
            title: 1,
            cover: 1,
            genre: 1
        })
        .skip(sk)
        .limit(lm)
        .toArray();

}

export async function countGamesInit() {

    return await games.countDocuments();

}

// Reviews
export async function deleteReview(id){

    return await games.findOneAndUpdate(
        { "reviews._id": new ObjectId(id) },
        { $pull: { reviews: { _id: new ObjectId(id) } } }
    );
}
export async function getProductByReview(id){

    return await games.findOne(
        { "reviews._id": new ObjectId(id) },
    );
}

export async function addReview(id, review){
    review._id = new ObjectId();
    return await games.findOneAndUpdate(
        { "_id": new ObjectId(id) },
        { $push: { reviews: review } }
    );
}

export async function updateReview(id, review){
    return await games.findOneAndUpdate(
        { "reviews._id": new ObjectId(id) },
        { 
            $set: {
                "reviews.$.username": review.username,
                "reviews.$.score": review.score,
                "reviews.$.date_publication": review.date_publication,
                "reviews.$.comment": review.comment,
            } 
        }
    );
}
