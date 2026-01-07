# South African Provinces and Major Cities/Towns

SA_LOCATIONS = {
    "Eastern Cape": [
        "Port Elizabeth (Gqeberha)",
        "East London",
        "Mthatha",
        "Grahamstown (Makhanda)",
        "Uitenhage",
        "Queenstown",
        "King William's Town",
        "Mdantsane",
        "Bhisho",
        "Alice",
        "Port Alfred",
        "Somerset East",
        "Graaff-Reinet",
        "Other"
    ],
    "Free State": [
        "Bloemfontein",
        "Welkom",
        "Bethlehem",
        "Kroonstad",
        "Sasolburg",
        "Phuthaditjhaba",
        "Virginia",
        "Odendaalsrus",
        "Bothaville",
        "Parys",
        "Harrismith",
        "Other"
    ],
    "Gauteng": [
        "Johannesburg",
        "Pretoria (Tshwane)",
        "Soweto",
        "Sandton",
        "Randburg",
        "Roodepoort",
        "Benoni",
        "Boksburg",
        "Germiston",
        "Alberton",
        "Springs",
        "Krugersdorp",
        "Centurion",
        "Midrand",
        "Kempton Park",
        "Vereeniging",
        "Vanderbijlpark",
        "Ekurhuleni",
        "Tembisa",
        "Katlehong",
        "Other"
    ],
    "KwaZulu-Natal": [
        "Durban",
        "Pietermaritzburg",
        "Newcastle",
        "Richards Bay",
        "Empangeni",
        "Ladysmith",
        "Dundee",
        "Vryheid",
        "Estcourt",
        "Port Shepstone",
        "Margate",
        "Scottburgh",
        "Ballito",
        "Umhlanga",
        "Pinetown",
        "Other"
    ],
    "Limpopo": [
        "Polokwane",
        "Thohoyandou",
        "Lebowakgomo",
        "Musina",
        "Makhado (Louis Trichardt)",
        "Tzaneen",
        "Phalaborwa",
        "Mokopane (Potgietersrus)",
        "Giyani",
        "Thabazimbi",
        "Bela-Bela (Warmbaths)",
        "Other"
    ],
    "Mpumalanga": [
        "Mbombela (Nelspruit)",
        "eMalahleni (Witbank)",
        "Secunda",
        "Middelburg",
        "Standerton",
        "Ermelo",
        "Barberton",
        "White River",
        "Bethal",
        "Piet Retief",
        "Sabie",
        "Other"
    ],
    "North West": [
        "Rustenburg",
        "Mahikeng (Mafikeng)",
        "Klerksdorp",
        "Potchefstroom",
        "Brits",
        "Vryburg",
        "Lichtenburg",
        "Stilfontein",
        "Orkney",
        "Zeerust",
        "Other"
    ],
    "Northern Cape": [
        "Kimberley",
        "Upington",
        "Kuruman",
        "Springbok",
        "De Aar",
        "Postmasburg",
        "Kathu",
        "Other"
    ],
    "Western Cape": [
        "Cape Town",
        "George",
        "Stellenbosch",
        "Paarl",
        "Somerset West",
        "Worcester",
        "Bellville",
        "Khayelitsha",
        "Mitchell's Plain",
        "Mowbray",
        "Wynberg",
        "Hermanus",
        "Knysna",
        "Mossel Bay",
        "Oudtshoorn",
        "Swellendam",
        "Saldanha",
        "Vredenburg",
        "Malmesbury",
        "Other"
    ]
}


def get_provinces():
    """Get list of all provinces"""
    return list(SA_LOCATIONS.keys())


def get_cities_by_province(province: str):
    """Get list of cities for a specific province"""
    return SA_LOCATIONS.get(province, [])


def validate_location(province: str, city: str) -> bool:
    """Validate if city exists in the given province"""
    if province not in SA_LOCATIONS:
        return False
    if city == "Other":
        return True
    return city in SA_LOCATIONS.get(province, [])
