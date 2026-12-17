# Guide Complet d'Examen : Volley, Klaxon, Intents et Sérialisation en Kotlin

Notes intégrées avec la théorie (pour la partie sans clavier), les règles de ce qui est permis ou interdit, le catalogue des structures JSON, des exemples reproductibles, tout le contenu clé des annexes (`Atelier1`, `Atelier1B`, `Atelier1C`, `Annexe 3`, `Annexe 3B`, `Annexe 3D`, `Annexe 7` et `Annexe 8 Revision`), ainsi que la **persistance avec fichiers texte, sérialisation, désérialisation et cycle de vie d'une activité**.

## 1. Configuration obligatoire (Avant d'écrire du code)

S'il manque l'un de ces éléments, l'application ne compilera pas ou échouera lors des requêtes réseau.

### A. Permission dans `AndroidManifest.xml`

Doit être placée **avant** la balise `<application>` :

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

* **Note d'examen :** La permission `INTERNET` ne nécessite **pas** de demande explicite à l'utilisateur pendant l'exécution (c'est une permission normale).
* Si l'URL de test utilise `http://` au lieu de `https://`, ajoutez également `android:usesCleartextTraffic="true"` dans la balise `<application>`.

### B. Dépendances dans `build.gradle.kts` (`Module :app`)

```kotlin
dependencies {
    implementation("com.android.volley:volley:1.2.1")
    implementation("com.beust:klaxon:5.5")
}
```

Après les avoir ajoutées, cliquez toujours sur **Sync Now**.

### C. Imports essentiels dans `MainActivity.kt`

```kotlin
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.view.View
import android.widget.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import com.android.volley.Request
import com.android.volley.toolbox.JsonArrayRequest
import com.android.volley.toolbox.JsonObjectRequest
import com.android.volley.toolbox.StringRequest
import com.android.volley.toolbox.Volley
import com.beust.klaxon.Json
import com.beust.klaxon.JsonObject
import com.beust.klaxon.Klaxon
import com.beust.klaxon.Parser
import java.io.BufferedReader
import java.io.BufferedWriter
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStreamReader
import java.io.ObjectInputStream
import java.io.ObjectOutputStream
import java.io.OutputStreamWriter
import java.io.Serializable
```

## 2. Théorie approfondie et Définitions (Partie sans clavier)

### A. Qu'est-ce que JSON ?

**JavaScript Object Notation.** Format léger d'échange de données en texte brut.

* **Objet `{ ... }` :** Collection de paires `"clé": valeur`. Les clés sont **toujours** entre guillemets doubles.
* **Tableau / Liste `[ ... ]` :** Liste ordonnée de valeurs séparées par des virgules.
* **Types valides :** `String`, `Number`, `Boolean`, `Object` (`{}`), `Array` (`[]`) et `null`.

### B. RPC (Remote Procedure Call)

Selon l'*Atelier 1*, le modèle client-serveur derrière les requêtes HTTP suit la logique du **RPC** :

1. Le **client (Caller)** envoie un message de requête (*Request*) au serveur avec des paramètres.
2. Le **serveur (Callee)** reçoit la requête, exécute l'opération et prépare une réponse.
3. Le serveur renvoie le message de réponse (*Reply*) au client, qui reprend son exécution avec le résultat.

### C. Qu'est-ce que Volley et quel est son cycle de vie ?

Volley est la librairie Android permettant d'effectuer des requêtes HTTP de manière **asynchrone** sans bloquer l'interface utilisateur (évite `NetworkOnMainThreadException`).

**Cycle de vie d'une requête Volley (Question classique d'examen) :**

1. **Fil principal (`Main Thread`) :** Vous créez la requête et l'ajoutez à la `RequestQueue` (`queue.add(request)`).
2. **Fil de cache (`CacheDispatcher`) :** Volley vérifie d'abord si la réponse est déjà en cache :
   * *Cache hit :* Lit les données depuis le cache et les livre au fil principal.
   * *Cache miss :* Transmet la requête aux fils réseau.
3. **Fils réseau (`NetworkDispatcher`) :** Exécutent la transaction HTTP réelle en arrière-plan, analysent (parsent) la réponse et l'écrivent dans le cache si applicable.
4. **Retour au fil principal (`Main Thread`) :** Volley livre la réponse automatiquement sur le fil de l'interface (UI). C'est pourquoi vous **POUVEZ** modifier un `TextView`, un `Spinner` ou un `ListView` directement dans le callback de réponse.

**Types de requêtes Volley :**

* `StringRequest` : Retourne le contenu brut sous forme de `String` (**celle qu'on utilise avec Klaxon**).
* `JsonObjectRequest` : Quand la racine du JSON est un objet `{ ... }` (sans Klaxon).
* `JsonArrayRequest` : Quand la racine du JSON est une liste `[ ... ]` (sans Klaxon).

**GET vs. POST :**

* `GET` : Pour **lire** ou demander des données (ex. page web ou fichier `.json` public). Les paramètres sont visibles dans l'URL.
* `POST` : Pour **envoyer** des données sensibles ou créer/modifier des informations (ex. connexion à un compte bancaire comme Desjardins).

### D. Pourquoi Klaxon et pas Gson ? (Question de l'*Atelier 1B*)

* **GSON** utilise la *Java Reflection* pour convertir du JSON en objets Java. On peut l'utiliser en Kotlin, mais il **pose des problèmes avec la nullabilité de Kotlin** (`null safety`).
* **Klaxon** est conçu spécifiquement pour **Kotlin**, en respectant ses types nullables (`?`) et ses valeurs par défaut.
* `Klaxon().parse<MaClasse>(json)` $\rightarrow$ Pour un JSON qui commence par `{`.
* `Klaxon().parseArray<MaClasse>(json)` $\rightarrow$ Pour un JSON qui commence par `[`.
* `Klaxon().toJsonString(monObjet)` $\rightarrow$ Sérialisation (de Kotlin vers JSON).

## 3. Ce qu'on PEUT faire vs. Ce qu'on NE PEUT PAS faire

### A. Asynchronisme et Volley

* **Vous POUVEZ :** Mettre à jour l'interface (`TextView`, `Spinner`, `ListView`) et sauvegarder les données dans une variable de classe **à l'intérieur** du callback de succès de Volley.
* **Vous POUVEZ :** Faire **deux requêtes Volley ou plus** dans la même `Activity` en utilisant la **même** `RequestQueue` (créez simplement `request1` et `request2`, puis faites `queue.add(request1)` et `queue.add(request2)`).
* **Vous NE POUVEZ PAS :** Faire une fonction qui exécute `queue.add(request)` et fait `return listeJeux` à la ligne suivante. Elle retournera toujours une liste vide car le réseau prend du temps et le `return` s'exécute avant l'arrivée de la réponse.
* **Vous NE POUVEZ PAS :** Oublier `queue.add(request)`. Sans cette ligne, la requête n'est jamais envoyée.

### B. Klaxon et `data class`

* **Vous POUVEZ :** Omettre les champs du JSON dont vous n'avez pas besoin ; Klaxon les ignore sans erreur.
* **Vous POUVEZ :** Changer l'ordre des attributs dans votre `data class` ; Klaxon cherche par **nom**, pas par position.
* **Vous POUVEZ :** Utiliser `@Json(name = "cle_json")` lorsque le nom dans le JSON est différent de celui de votre variable Kotlin (ou contient des tirets/espaces).
* **Vous POUVEZ :** Utiliser `@Json(ignored = true)` pour des attributs internes Kotlin qui n'existent pas dans le JSON.
* **Vous NE POUVEZ PAS :** Déclarer un champ obligatoire (sans `?` ni `= null`) s'il peut manquer ou être `null` dans le JSON.
* **Vous NE POUVEZ PAS :** Utiliser `Klaxon().parse<List<Jeu>>(response)` quand le JSON commence par `[`. Il est **obligatoire** d'utiliser `parseArray<Jeu>(response)`.

### C. Spinner, ListView et Boutons

* **Vous POUVEZ :** Passer une `List<MonObjet>` à un `ArrayAdapter` en redéfinissant `override fun toString(): String` dans votre `data class`.
* **Vous POUVEZ :** Désactiver des boutons (`btn.isEnabled = false`) jusqu'à ce que Volley ait fini de charger les données.
* **Vous NE POUVEZ PAS :** Faire `spinner.selectedItem as Article` sans être certain que le `Spinner` contient déjà des éléments. Utilisez `as? Article` et vérifiez `!= null`.
* **Vous NE POUVEZ PAS :** Utiliser `this` dans un objet anonyme (`object : AdapterView.OnItemSelectedListener`). Utilisez `this@MainActivity`.

## 4. Catalogue complet des structures JSON

### Cas 1 : Objet simple `{ ... }`

```json
{ "id": 101, "nom": "Zelda", "prix": 79.99, "disponible": true }
```

```kotlin
data class JeuSimple(val id: Int, val nom: String, val prix: Double, val disponible: Boolean)
val jeu = Klaxon().parse<JeuSimple>(response)
```

### Cas 2 : Objet dans un Objet (Imbriqué)

```json
{
  "nom": "Hollow Knight",
  "studio": { "nom": "Team Cherry", "pays": "Australie" }
}
```

```kotlin
data class Studio(val nom: String, val pays: String)
data class JeuAvecStudio(val nom: String, val studio: Studio)
val jeu = Klaxon().parse<JeuAvecStudio>(response)
// Accès : jeu?.studio?.pays
```

### Cas 3 : Liste de types simples dans un Objet

```json
{ "nom": "The Witcher 3", "plateformes": ["PC", "PS5", "Switch"] }
```

```kotlin
data class JeuTags(val nom: String, val plateformes: List<String>)
```

### Cas 4 : Liste d'Objets dans un Objet + `@Json` (*Atelier 1B*)

Si le JSON `https://www.ericlabonte.com/articles.json` possède une clé `"articles"` et qu'en Kotlin vous voulez nommer votre liste `mesProduits` :

```kotlin
data class Produit(
    val nom: String,
    val prix: Double
) {
    override fun toString(): String = nom
}

data class ListeProduits(
    @Json(name = "articles")
    val mesProduits: List<Produit>
)

// Parsing :
val resultat = Klaxon().parse<ListeProduits>(response)
val liste = resultat?.mesProduits ?: emptyList()
```

### Cas 5 : Liste directement à la racine `[ ... ]` (*Annexe 8 Revision - jeux_video.json*)

```json
[
  { "nom": "Astro Bot", "prix": 79.99, "console": "PlayStation 5" },
  { "nom": "Halo Infinite", "prix": 79.99, "console": "Xbox Series X/S" }
]
```

```kotlin
data class Jeu(
    val nom: String,
    val prix: Double,
    val console: String
) {
    override fun toString(): String = nom
}

// OBLIGATOIRE d'utiliser parseArray car la racine commence par '['
val jeux: List<Jeu>? = Klaxon().parseArray<Jeu>(response)
```

### Cas 6 : Champs optionnels, nullables et avec tirets

```kotlin
data class JeuSpecial(
    @Json(name = "nom-complet")
    val nomComplet: String,
    val rabais: Double? = null,
    @Json(ignored = true)
    var favori: Boolean = false
)
```

### Cas 7 : Parsing manuel avec `Parser` de Klaxon (sans `data class`)

```kotlin
val parser = Parser.default()
val jsonObj = parser.parse(StringBuilder(response)) as JsonObject
val tableau = jsonObj.array<JsonObject>("articles")
```

## 5. Exemples complets et reproductibles (Basés sur vos Annexes)

### Exemple 1 : Solution *Annexe 8* (2 requêtes Volley dans la même Activity)

* **Requête 1 (Volley pur avec `JsonArrayRequest`) :** Compter combien de jeux sont sur `"PlayStation 5"`.
* **Requête 2 (Volley `StringRequest` + Klaxon `parseArray`) :** Calculer le prix moyen.

```kotlin
val url = "https://www.ericlabonte.com/jeux_video.json"
val queue = Volley.newRequestQueue(this)

// Requête 1 : Seulement Volley (JsonArrayRequest car la racine est '[')
val reqPS5 = JsonArrayRequest(
    Request.Method.GET, url, null,
    { jsonArray ->
        var compteur = 0
        for (i in 0 until jsonArray.length()) {
            val jeu = jsonArray.getJSONObject(i)
            if (jeu.getString("console") == "PlayStation 5") {
                compteur++
            }
        }
        txtNbPS5.text = "Jeux PS5 : $compteur"
    },
    { error -> txtNbPS5.text = "Erreur : ${error.message}" }
)

// Requête 2 : Volley (StringRequest) + Klaxon (parseArray)
val reqMoyenne = StringRequest(
    Request.Method.GET, url,
    { response ->
        val jeux = Klaxon().parseArray<Jeu>(response)
        if (!jeux.isNullOrEmpty()) {
            var somme = 0.0
            for (jeu in jeux) {
                somme += jeu.prix
            }
            val moyenne = somme / jeux.size
            txtMoyenne.text = "Moyenne : ${"%.2f".format(moyenne)} $"
        }
    },
    { error -> txtMoyenne.text = "Erreur : ${error.message}" }
)

// On ajoute les deux à la MÊME RequestQueue
queue.add(reqPS5)
queue.add(reqMoyenne)
```

### Exemple 2 : `Spinner` + Bouton + Événement automatique

```kotlin
private var listeJeux: List<Jeu> = emptyList()

// Dans la réponse de Volley :
val jeux = Klaxon().parseArray<Jeu>(response)
if (jeux != null) {
    listeJeux = jeux
    val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, listeJeux)
    adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
    spinnerJeux.adapter = adapter
}

// Bouton qui lit l'élément sélectionné
btnAfficher.setOnClickListener {
    val jeuChoisi = spinnerJeux.selectedItem as? Jeu
    if (jeuChoisi != null) {
        txtDetails.text = "${jeuChoisi.nom} - ${jeuChoisi.prix} $"
    }
}

// Réaction automatique lors du changement dans le Spinner
spinnerJeux.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
    override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
        val jeu = listeJeux[position]
        txtDetails.text = "Sélectionné : ${jeu.nom}"
    }
    override fun onNothingSelected(parent: AdapterView<*>?) {}
}
```

### Exemple 3 : `ListView` à 2 lignes (`SimpleAdapter`) + Clic (*Atelier 1 et 1B*)

```kotlin
val donnees = ArrayList<HashMap<String, String>>()
for (p in listeProduits) {
    val map = HashMap<String, String>()
    map["nom"] = p.nom
    map["prix"] = "${p.prix} $"
    donnees.add(map)
}

val adapter = SimpleAdapter(
    this,
    donnees,
    android.R.layout.simple_list_item_2,
    arrayOf("nom", "prix"),
    intArrayOf(android.R.id.text1, android.R.id.text2)
)
listView.adapter = adapter

listView.setOnItemClickListener { _, _, position, _ ->
    val produit = listeProduits[position]
    Toast.makeText(this, "Prix : ${produit.prix} $", Toast.LENGTH_SHORT).show()
}
```

## 6. Intents : Explicites, Implicites et Patron Boomerang (Partie très importante)

### A. Différence clé

* **Intent Explicite :** Vous spécifiez exactement la classe/Activity de destination dans votre propre application (ex. passer de `MainActivity` à `DetailActivity`).
* **Intent Implicite :** Vous spécifiez une **action** (et optionnellement un `Uri` de données), et Android choisit quelle application du téléphone s'en charge (navigateur, téléphone, cartes, caméra, messagerie).

### B. Fonction de portée `apply` en Kotlin (Mentionnée dans l'*Annexe 7*)

`apply` permet de configurer les propriétés et d'appeler des méthodes sur un objet sans répéter son nom, et **retourne le même objet**. C'est idéal pour créer un `Intent` :

```kotlin
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("NOM", "Zelda")
    putExtra("PRIX", 79.99)
}
startActivity(intent)
```

### C. Intents Explicites (Changer d'écran et passer des données)

#### 1. Envoyer des données simples (`MainActivity` $\rightarrow$ `DetailActivity`)

```kotlin
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("TITRE", "Mario Kart")
    putExtra("PRIX", 109.99)
    putExtra("DISPO", true)
}
startActivity(intent)
```

#### 2. Recevoir des données simples dans `DetailActivity`

```kotlin
val titre = intent.getStringExtra("TITRE") ?: "Sans titre"
val prix = intent.getDoubleExtra("PRIX", 0.0)
val dispo = intent.getBooleanExtra("DISPO", false)
txtResultat.text = "$titre - $prix$ (Disponible : $dispo)"
```

#### 3. Passer un **Objet complet** (`Serializable`)

Votre `data class` doit implémenter `java.io.Serializable` :

```kotlin
import java.io.Serializable

data class JeuSerializable(val nom: String, val prix: Double) : Serializable
```

* **Envoyer :**

```kotlin
val jeu = JeuSerializable("Hades", 29.99)
val intent = Intent(this, DetailActivity::class.java)
intent.putExtra("OBJET_JEU", jeu)
startActivity(intent)
```

* **Recevoir :**

```kotlin
val jeu = intent.getSerializableExtra("OBJET_JEU") as? JeuSerializable
if (jeu != null) {
    txtNom.text = jeu.nom
}
```

### D. Patron Boomerang (Aller vers un autre écran et recevoir un résultat au retour)

Dans Android moderne, on remplace `startActivityForResult` (obsolète) par **`registerForActivityResult`**.

* **Note théorique de l'*Annexe 7* :** L'interface `ActivityResultCallback` est une **interface fonctionnelle** (elle n'a qu'une seule méthode abstraite), donc en Kotlin on peut la simplifier avec une **expression lambda** `{ result -> ... }`.

#### Étape 1 : Dans `MainActivity` (Enregistrer le launcher AVANT ou au début de `onCreate`)

```kotlin
private val boomerangLauncher = registerForActivityResult(
    ActivityResultContracts.StartActivityForResult()
) { result ->
    if (result.resultCode == RESULT_OK) {
        val reponse = result.data?.getStringExtra("REPONSE")
        txtResultat.text = "De retour avec : $reponse"
    }
}

// Pour lancer le deuxième écran depuis un bouton :
btnOuvrir.setOnClickListener {
    val intent = Intent(this, SecondeActivity::class.java)
    intent.putExtra("QUESTION", "Confirmez-vous ?")
    boomerangLauncher.launch(intent)
}
```

#### Étape 2 : Dans `SecondeActivity` (Renvoyer le résultat et fermer l'écran)

```kotlin
btnConfirmer.setOnClickListener {
    val intentRetour = Intent().apply {
        putExtra("REPONSE", "Oui, confirmé !")
    }
    setResult(RESULT_OK, intentRetour)
    finish() // Ferme SecondeActivity et retourne à MainActivity
}
```

### E. Intents Implicites (*Annexe 7*)

```kotlin
// 1. Ouvrir une page web
val intentWeb = Intent(Intent.ACTION_VIEW, Uri.parse("https://www.cvm.qc.ca"))
startActivity(intentWeb)

// 2. Composer un numéro de téléphone
val intentTel = Intent(Intent.ACTION_DIAL, Uri.parse("tel:+5145551234"))
startActivity(intentTel)

// 3. Ouvrir Google Maps à une ville
val intentMap = Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=Montreal,+Quebec,+Canada"))
startActivity(intentMap)

// 4. Partager du texte (Android Sharesheet)
val sendIntent = Intent().apply {
    action = Intent.ACTION_SEND
    putExtra(Intent.EXTRA_TEXT, "Une opinion que je tiens à partager")
    type = "text/plain"
}
startActivity(Intent.createChooser(sendIntent, "Partager avec..."))
```

## 7. Persistance : Sérialisation et Désérialisation (Fichiers binaires et texte)

### A. Théorie et définitions (Clé pour la partie sans clavier)

* **Persistance :** Action de sauvegarder des données sur le stockage interne de l'appareil afin qu'elles soient conservées même après la fermeture de l'application ou le redémarrage du téléphone.
* **Sérialisation (*Serialization*) :** Processus qui convertit un **objet en mémoire** (ou une liste d'objets) en une **suite d'octets** (binaire) ou en **texte** (ex. JSON) pour pouvoir le sauvegarder dans un fichier ou le transmettre par le réseau / un `Intent`.
* **Désérialisation (*Deserialization*) :** Processus inverse : reconstruit l'**objet en mémoire** à partir de la suite d'octets (fichier binaire) ou du texte (JSON).
* **Interface `java.io.Serializable` :** Interface marqueur (sans méthode à implémenter) qui indique à la JVM/Android qu'une classe peut être sérialisée et désérialisée.
* **Stockage interne privé sur Android (`openFileOutput` / `openFileInput`) :**
  * Les fichiers sont enregistrés dans le dossier privé de l'app (accessible uniquement par elle).
  * **Aucune permission** n'est requise dans `AndroidManifest.xml`.
  * `Context.MODE_PRIVATE` : crée le fichier s'il n'existe pas ou **écrase** son contenu s'il existe déjà.
  * `Context.MODE_APPEND` : **ajoute** à la fin du fichier existant (utile pour du texte, **déconseillé** pour des objets sérialisés avec `ObjectOutputStream`).

### B. Ce qu'on PEUT faire vs. Ce qu'on NE DOIT PAS faire (Sérialisation)

| Règle | Ce qu'on PEUT / DOIT faire | Ce qu'on NE DOIT PAS faire |
| :--- | :--- | :--- |
| **Interface** | Ajouter `: Serializable` à la `data class` **et à toutes les classes qu'elle contient** (si un objet en contient un autre). | Oublier `: Serializable` sur une sous-classe (lance `NotSerializableException`). |
| **Sauvegarder une liste** | Sérialiser **la liste entière en un seul appel** (`oos.writeObject(maListe)`). | Utiliser `MODE_APPEND` avec `ObjectOutputStream` (écrit plusieurs en-têtes et corrompt la lecture avec `StreamCorruptedException`). |
| **Lecture sécurisée** | Vérifier si le fichier existe ou entourer la lecture d'un `try { ... } catch (e: FileNotFoundException)` (la première fois que l'app s'ouvre, le fichier n'existe pas encore). | Supposer que le fichier existe toujours au premier lancement. |
| **Fermeture des flux** | Utiliser `.use { ... }` en Kotlin (ferme automatiquement le flux même en cas d'exception) ou appeler `.close()`. | Laisser un `FileOutputStream` / `ObjectOutputStream` ouvert (risque de perte de données ou de fuite mémoire). |
| **Champs temporaires** | Utiliser `@Transient` en Kotlin (équivalent de `transient` en Java) pour exclure un champ de la sérialisation binaire (ex. un mot de passe). | Sérialiser des références Android comme `Context`, `Activity`, `TextView` ou `Button` (non sérialisables). |

### C. Exemple 1 : Sérialisation et Désérialisation binaire (`ObjectOutputStream` / `ObjectInputStream`)

#### 1. Modèle de données (`Serializable`)

```kotlin
import java.io.Serializable

data class Etudiant(
    val nom: String,
    val note: Double,
    @Transient val motDePasseTemp: String = "" // Ne sera PAS sauvegardé dans le fichier
) : Serializable
```

#### 2. Sauvegarder (Sérialiser) une `ArrayList<Etudiant>` dans un fichier interne

```kotlin
fun sauvegarderListe(context: Context, liste: ArrayList<Etudiant>, nomFichier: String = "etudiants.ser") {
    try {
        val fos: FileOutputStream = context.openFileOutput(nomFichier, Context.MODE_PRIVATE)
        ObjectOutputStream(fos).use { oos ->
            oos.writeObject(liste) // Convertit toute la liste en octets
        }
    } catch (e: Exception) {
        e.printStackTrace()
    }
}
```

#### 3. Charger (Désérialiser) la `ArrayList<Etudiant>` depuis le fichier interne

```kotlin
@Suppress("UNCHECKED_CAST")
fun chargerListe(context: Context, nomFichier: String = "etudiants.ser"): ArrayList<Etudiant> {
    return try {
        val fis: FileInputStream = context.openFileInput(nomFichier)
        ObjectInputStream(fis).use { ois ->
            ois.readObject() as? ArrayList<Etudiant> ?: ArrayList()
        }
    } catch (e: Exception) {
        // Premier lancement : le fichier n'existe pas encore
        ArrayList()
    }
}
```

### D. Exemple 2 : Sauvegarder et lire un fichier texte simple (`BufferedWriter` / `BufferedReader`)

```kotlin
// Écrire du texte (remplace le contenu avec MODE_PRIVATE ; ajouter à la fin avec MODE_APPEND)
fun ecrireTexte(context: Context, texte: String, nomFichier: String = "notes.txt") {
    val fos = context.openFileOutput(nomFichier, Context.MODE_PRIVATE)
    BufferedWriter(OutputStreamWriter(fos)).use { writer ->
        writer.write(texte)
        writer.newLine()
    }
}

// Lire le texte ligne par ligne
fun lireTexte(context: Context, nomFichier: String = "notes.txt"): String {
    return try {
        val fis = context.openFileInput(nomFichier)
        BufferedReader(InputStreamReader(fis)).use { reader ->
            reader.readText()
        }
    } catch (e: Exception) {
        ""
    }
}
```

### E. Exemple 3 : Sérialisation / Désérialisation en **JSON avec Klaxon** (Fichier texte lisible)

Combine les deux mondes : facile à lire/déboguer et compatible avec Volley.

```kotlin
// 1. Objet/Liste Kotlin -> texte JSON (Sérialisation) -> fichier texte
fun sauvegarderJson(context: Context, liste: List<Jeu>, nomFichier: String = "jeux.json") {
    val jsonString: String = Klaxon().toJsonString(liste)
    val fos = context.openFileOutput(nomFichier, Context.MODE_PRIVATE)
    BufferedWriter(OutputStreamWriter(fos)).use { it.write(jsonString) }
}

// 2. Fichier texte -> texte JSON -> Liste d'objets Kotlin (Désérialisation)
fun chargerJson(context: Context, nomFichier: String = "jeux.json"): List<Jeu> {
    return try {
        val fis = context.openFileInput(nomFichier)
        val jsonString = BufferedReader(InputStreamReader(fis)).use { it.readText() }
        Klaxon().parseArray<Jeu>(jsonString) ?: emptyList()
    } catch (e: Exception) {
        emptyList()
    }
}
```

### F. Tableau comparatif (Question typique d'examen)

| Critère | Fichier texte (`BufferedWriter`/`Reader`) | Sérialisation binaire (`ObjectOutputStream`) | Sérialisation JSON (`Klaxon`) |
| :--- | :--- | :--- | :--- |
| **Format** | Texte brut (lisible par l'humain) | Binaire (illisible directement) | Texte structuré JSON (lisible) |
| **Interface requise** | Aucune | `Serializable` obligatoire | Aucune |
| **Idéal pour** | Logs, notes simples, CSV | Sauvegarder des objets/listes Kotlin rapidement en local | Échanger des données avec un serveur (Volley) ou sauvegarder un fichier portable |
| **Outil d'exclusion** | Ne pas l'écrire | `@Transient` | `@Json(ignored = true)` |

## 8. Annexes 3, 3B et 3D : Singleton, `LocalDate`, `DatePickerDialog`, `SeekBar` et Cycle de vie

Cette section rassemble exactement ce que le professeur couvre dans `Annexe3-_Serialisation.docx`, `Annexe_3d.docx` et `Annexe3B_Exercice_Serialisation.docx`, avec des repères `// <-- À CHANGER SI...` pour adapter facilement le code à n'importe quelle question d'examen.

### A. Annexe 3 – Sérialisation d'objets (`Memo`, `Singleton`, `LocalDate`)

**Pourquoi abandonner les fichiers texte simples (`Annexe 1`) ?**
1. Aucun modèle de données (`data class`).
2. Obligation de recréer les flux à chaque ajout.
3. Difficile de gérer des objets complexes (ex. texte + `LocalDate`).

**Réponses clés aux questions de l'annexe :**
* **`LocalDate` et `minSdk` :** `java.time.LocalDate` nécessite **`minSdk = 26`** dans `build.gradle.kts` (au lieu de `24`).
* **`Serializable` :** *marker interface* (aucune méthode à implémenter). Ajoutez `: Serializable` à votre classe et vérifiez que chaque propriété l'est aussi (`String`, `Int`, `Double`, `LocalDate` et `ArrayList` le sont déjà).
* **Où appeler `serialiserListe()` ?** Dans **`onStop()`** (ou `onPause()`) de l'activité où l'utilisateur quitte l'écran / l'app — **jamais uniquement dans `onDestroy()`** (instable).
* **Où appeler `recupererListe()` ?** Dans **`onCreate()`** de l'activité de départ, entouré d'un `try/catch (FileNotFoundException)` pour le tout premier lancement.

#### 1. Modèle + Singleton prêts à adapter

```kotlin
import android.content.Context
import java.io.FileNotFoundException
import java.io.ObjectInputStream
import java.io.ObjectOutputStream
import java.io.Serializable
import java.time.LocalDate

// <-- À CHANGER SI l'examen demande d'autres champs (ex. prix, priorité, etc.)
data class Memo(
    val texte: String,
    val dateEcheance: LocalDate
) : Serializable // <-- OBLIGATOIRE pour sérialiser l'objet

object SingletonListeMemos {
    // <-- À CHANGER SI le nom du fichier demandé est différent
    private const val NOM_FICHIER = "fichier.ser"

    var liste: ArrayList<Memo> = ArrayList()

    fun ajouterMemo(memo: Memo) {
        liste.add(memo)
    }

    // Trie du plus urgent (date la plus proche) au moins urgent
    fun trierParUrgence() {
        // <-- À CHANGER SI on trie par un autre champ (ex. { it.texte })
        liste.sortBy { it.dateEcheance }
    }

    // Sauvegarder (Sérialiser)
    fun serialiserListe(context: Context) {
        context.openFileOutput(NOM_FICHIER, Context.MODE_PRIVATE).use { fos ->
            ObjectOutputStream(fos).use { oos ->
                oos.writeObject(liste)
            }
        }
    }

    // Charger (Désérialiser)
    fun recupererListe(context: Context): ArrayList<Memo> {
        return try {
            context.openFileInput(NOM_FICHIER).use { fis ->
                ObjectInputStream(fis).use { ois ->
                    @Suppress("UNCHECKED_CAST")
                    val temp = ois.readObject() as? ArrayList<Memo>
                    liste = temp ?: ArrayList()
                    liste
                }
            }
        } catch (e: FileNotFoundException) {
            // Premier lancement : fichier.ser n'existe pas encore
            liste = ArrayList()
            liste
        }
    }
}
```

#### 2. `DatePickerDialog` avec `LocalDate` (piège des mois 0–11 vs 1–12)

```kotlin
import android.app.DatePickerDialog
import java.time.LocalDate

val aujourdhui = LocalDate.now()
var dateChoisie: LocalDate = aujourdhui

btnDate.setOnClickListener {
    DatePickerDialog(
        this,
        { _, annee, mois, jour ->
            // ATTENTION : DatePickerDialog donne mois 0..11, LocalDate veut 1..12 -> mois + 1
            dateChoisie = LocalDate.of(annee, mois + 1, jour)
            txtDate.text = dateChoisie.toString() // Format YYYY-MM-DD
        },
        aujourdhui.year,
        aujourdhui.monthValue - 1, // <-- -1 pour l'ouvrir sur le bon mois
        aujourdhui.dayOfMonth
    ).show()
}
```

---

### B. Annexe 3D – Cycle de vie d'une activité (Android 12+ / API 34–35)

En Kotlin, appuyez sur **`Ctrl + O`** dans une `Activity` pour générer les 7 méthodes : `onCreate`, `onStart`, `onResume`, `onRestart`, `onPause`, `onStop`, `onDestroy`.

```kotlin
import android.util.Log

override fun onStart() {
    super.onStart()
    Log.i("cycle", "onStart") // <-- Filtrez "tag:cycle" dans Logcat
}

override fun onStop() {
    super.onStop()
    Log.i("cycle", "onStop")
    // <-- C'est ICI qu'on sauvegarde les données (plus fiable que onDestroy)
    SingletonListeMemos.serialiserListe(this)
}
```

| Action de l'utilisateur (API 34 / 35) | Méthodes traversées (typiquement) |
| :--- | :--- |
| Lancer l'app / l'activité | `onCreate` → `onStart` → `onResume` |
| Bouton `HOME` (cercle) | `onPause` → `onStop` (même processus) |
| Revenir depuis le menu ou `Récents` | `onRestart` → `onStart` → `onResume` |
| Bouton `Back` (triangle, sur l'activité racine) | `onPause` → `onStop` (Android 12+ garde l'app en arrière-plan) |
| `Récents` (carré) + glisser vers le haut (*swipe up*) | `onPause` → `onStop` (processus détruit ; `onDestroy` pas garanti) |
| Tourner le téléphone (*rotation*) | `onPause` → `onStop` → `onDestroy` → `onCreate` → `onStart` → `onResume` |
| Changement de langue du téléphone puis retour | Activité recréée (`onCreate` → `onStart` → `onResume`) |

**À retenir pour la théorie :**
* **Rotation :** le cycle de vie est refait au complet (`onCreate`, `onStart`, etc.).
* **`onDestroy` :** instable, **pas toujours appelé** lorsqu'on pourrait le croire.
* **Nouveau processus :** *Récents* + glisser vers le haut, `finish()` (si une seule activité), `System.exit(0)`, ou manque de ressources mémoire.

---

### C. Annexe 3B – Exercice Sérialisation (`Volume` + 3 `SeekBar`, sans Singleton)

* **Est-ce que `Volume` est sérialisable ?** Non par défaut ; il faut ajouter **`: Serializable`**.
* **Besoin d'un `Singleton` ?** Non, car il n'y a qu'**une seule activité**.

```kotlin
// Volume.kt
import java.io.Serializable

// <-- À CHANGER SI d'autres réglages sont ajoutés (ex. luminosité)
data class Volume(
    var sonnerie: Int = 50,
    var media: Int = 50,
    var notifications: Int = 50
) : Serializable
```

```kotlin
// MainActivity.kt
import android.content.Context
import android.os.Bundle
import android.widget.SeekBar
import androidx.appcompat.app.AppCompatActivity
import java.io.FileNotFoundException
import java.io.ObjectInputStream
import java.io.ObjectOutputStream

class MainActivity : AppCompatActivity() {

    private val nomFichier = "volume.ser" // <-- À CHANGER SI nécessaire
    private var volume = Volume()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val seekSonnerie = findViewById<SeekBar>(R.id.seekSonnerie)
        val seekMedia = findViewById<SeekBar>(R.id.seekMedia)
        val seekNotifications = findViewById<SeekBar>(R.id.seekNotifications)

        // 1. Restaurer l'objet sauvegardé au démarrage
        volume = lireVolume()
        seekSonnerie.progress = volume.sonnerie
        seekMedia.progress = volume.media
        seekNotifications.progress = volume.notifications

        // 2. Écouter les changements (modifiez seulement la propriété assignée)
        seekSonnerie.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                volume.sonnerie = progress // <-- propriété à changer pour chaque SeekBar
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) {}
            override fun onStopTrackingTouch(seekBar: SeekBar?) {}
        })

        seekMedia.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                volume.media = progress
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) {}
            override fun onStopTrackingTouch(seekBar: SeekBar?) {}
        })

        seekNotifications.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                volume.notifications = progress
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) {}
            override fun onStopTrackingTouch(seekBar: SeekBar?) {}
        })
    }

    // 3. Sauvegarder automatiquement quand on quitte l'activité
    override fun onStop() {
        super.onStop()
        sauvegarderVolume(volume)
    }

    private fun sauvegarderVolume(obj: Volume) {
        openFileOutput(nomFichier, Context.MODE_PRIVATE).use { fos ->
            ObjectOutputStream(fos).use { oos ->
                oos.writeObject(obj)
            }
        }
    }

    private fun lireVolume(): Volume {
        return try {
            openFileInput(nomFichier).use { fis ->
                ObjectInputStream(fis).use { ois ->
                    (ois.readObject() as? Volume) ?: Volume()
                }
            }
        } catch (e: FileNotFoundException) {
            Volume()
        }
    }
}
```