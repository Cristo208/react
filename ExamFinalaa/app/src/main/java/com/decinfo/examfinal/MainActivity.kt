package com.decinfo.examfinal

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.android.volley.Request
import com.android.volley.toolbox.JsonArrayRequest
import com.android.volley.toolbox.StringRequest
import com.android.volley.toolbox.Volley
import com.beust.klaxon.JsonArray
import com.beust.klaxon.Klaxon

class MainActivity : AppCompatActivity() {

    private val urlCadeaux = "https://www.ercilabonte.com/cadeaux.json"
    private val  queue = Volley.newRequestQueue(this)
    private val liste :  List<Cadeaux> = TODO()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
    }
    val reqLesCadeaux = StringRequest(
        Request.Method.GET, urlCadeaux,
        { response ->
            val cad = Klaxon().parseArray<Cadeaux>(response)
            if (!cad.isNullOrEmpty()) {

                for (cadeau in cad) {
                    for (obj in liste){
                        obj.nom = cadeau.nom
                        obj.provenance = cadeau.provenance
                    }
                }
            }
        },
        { error ->  }
    )
}