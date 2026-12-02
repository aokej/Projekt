$(function(){

    let operacje = JSON.parse(localStorage.getItem("operacje")) || []
    let currId = null

    function zapisz(){
        localStorage.setItem("operacje", JSON.stringify(operacje))
    }

    
        function wyswietl(){
        $("#lista").empty()

        let filtrTyp = $("#filtrTyp").val()
        let filtrKategoria = $("#filtrKategoria").val()
        let sortowanie = $("#sortowanie").val()

        
        let lista = []
        for(let i = 0; i < operacje.length; i++){
            let pasujeTyp = (filtrTyp == "wszystkie" || operacje[i].typ == filtrTyp)
            let pasujeKat = (filtrKategoria == "wszystkie" || operacje[i].kategoria == filtrKategoria)

            if(pasujeTyp && pasujeKat){
                lista.push(operacje[i])
            }
        }

        
        if(sortowanie == "rosnaco"){
            lista.sort(function(a, b){
                 return a.kwota - b.kwota 
            })
        }else if(sortowanie == "malejaco"){
            lista.sort(function(a, b){
                 return b.kwota - a.kwota    
            })
        }

        for(let i = 0; i < lista.length; i++){
            let op = lista[i]

            let kolor = "table-danger"
            if(op.typ == "przychod"){
                kolor = "table-success"
            }

            $("#lista").append(
                "<tr class='" + kolor + "'>" +
                    "<td>" + op.opis + "</td>" +
                    "<td>" + op.kategoria + "</td>" +
                    "<td>" + op.kwota.toFixed(2) + " zł</td>" +
                    "<td>" +
                        "<button class='btn btn-sm btn-warning edytuj' data-id='" + op.id + "'>edytuj</button> " +
                        "<button class='btn btn-sm btn-danger usun' data-id='" + op.id + "'>usuń</button>" +
                    "</td>" +
                "</tr>"
            )
        }
        podsumowanie();
        zestawienie()
    }

    wyswietl()

    $("#filtrTyp, #filtrKategoria, #sortowanie").on("change", function(){
        wyswietl()
    })


   

    $("form").submit(function(e){
        e.preventDefault()
        let opis = $("#opis").val().trim()
        let kwotaTekst = $("#kwota").val().trim()
        let kwota = Number(kwotaTekst)
        let typ = $("#typ").val()
        let kategoria = $("#kategoria").val()

        if(opis.length == 0){
            $("#blad").text("opis nie może być pusty")
            return
        }

        if(kwotaTekst == "" || isNaN(kwota) || kwota <= 0){
            $("#blad").text("kwota musi być większa od 0")
            return
        }

       

        $("#blad").text("")
        

            if(currId == null){
            let operacja = {
                id: Date.now(),
                opis: opis,
                kwota: kwota,
                typ: typ,
                kategoria: kategoria
            }
            operacje.push(operacja)
        }else{
            
            for(let i = 0; i < operacje.length; i++){
                if(operacje[i].id == currId){
                    operacje[i].opis = opis
                    operacje[i].kwota = kwota
                    operacje[i].typ = typ
                    operacje[i].kategoria = kategoria
                    break
                }
            }
            currId = null
            $("#dodaj").text("Dodaj")
        }
        zapisz()
        wyswietl()

        
        $("#opis").val("")
        $("#kwota").val("")
    })

   

    $("#lista").on("click", ".usun", function(){
        let id = $(this).data("id")

        for(let i = 0; i < operacje.length; i++){
            if(operacje[i].id == id){
                operacje.splice(i, 1)
                break
            }
        }

        zapisz()
        wyswietl()
    })

    $("#lista").on("click", ".edytuj", function(){
        let id = $(this).data("id")

        for(let i = 0; i < operacje.length; i++){
            if(operacje[i].id == id){
                $("#opis").val(operacje[i].opis)
                $("#kwota").val(operacje[i].kwota)
                $("#typ").val(operacje[i].typ)
                $("#kategoria").val(operacje[i].kategoria)
                break
            }
        }

        currId = id
        $("#dodaj").text("Zapisz zmiany")
    })


     function podsumowanie(){
        let przychody = 0
        let wydatki = 0

        for(let i = 0; i < operacje.length; i++){
            if(operacje[i].typ == "przychod"){
                przychody = przychody + operacje[i].kwota
            }else{
                wydatki = wydatki + operacje[i].kwota
            }
        }

        let saldo = przychody - wydatki

        $("#sumaPrzychodow").text(przychody.toFixed(2))
        $("#sumaWydatkow").text(wydatki.toFixed(2))
        $("#saldo").text(saldo.toFixed(2))

        if(saldo > 0){
            $("#saldo").css("color", "green")
        }else if(saldo < 0){
            $("#saldo").css("color", "red")
        }else{
            $("#saldo").css("color", "black")
        }
    }

        function zestawienie(){
        $("#zestawienie").empty()
        $("#pasekKategorii").empty()

        let kolory = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22"]

        
        let wszystkie = 0
        for(let i = 0; i < operacje.length; i++){
            if(operacje[i].typ == "wydatek"){
                wszystkie = wszystkie + operacje[i].kwota
            }
        }

        
       
        $("#kategoria option").each(function(index){
            let kat = $(this).val()
            let nazwa = $(this).text()
            let kolor = kolory[index]
            let suma = 0

            for(let i = 0; i < operacje.length; i++){
                if(operacje[i].typ == "wydatek" && operacje[i].kategoria == kat){
                    suma = suma + operacje[i].kwota
                }
            }

            let procent = 0
            if(wszystkie > 0){
                procent = suma / wszystkie * 100
            }

            
            $("#pasekKategorii").append(
                "<div class='kawalek' style='width:" + procent + "%; background-color:" + kolor + "'></div>"
            )

            
            $("#zestawienie").append(
                "<tr>" +
                    "<td><div class='kwadrat' style='background-color:" + kolor + "'></div></td>" +
                    "<td>" + nazwa + "</td>" +
                    "<td>" + suma.toFixed(2) + " zł</td>" +
                    "<td>" + procent.toFixed(1) + "%</td>" +
                "</tr>"
            )
        })
    }


})