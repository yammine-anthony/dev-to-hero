#!/usr/bin/env python3
"""
migrate_to_ids.py — Dev to Hero
Migre page-data.js : remplace les noms de prérequis par leurs IDs numériques.
Ex : 'Higher Order Functions' → 29   |   'Variables' → 1

Usage : python3 migrate_to_ids.py
Entrée  : page-data.js (dans le même dossier)
Sortie  : page-data.js (remplacement en place, backup → page-data.js.bak)
"""

import re
import shutil

# ── Table nom → ID (doit correspondre exactement à PREREQ_IDS dans mappings.js) ──
PREREQ_NAMES = {
    'Variables':               1,
    'Primitive Types':         2,
    'Operators':               3,
    'Conditions':              4,
    'Arrays':                  5,
    'Basic Objects':           6,
    'Number':                  7,
    'Math':                    8,
    'Template Literals':       9,
    'Type Coercion':          10,
    'Loops':                  11,
    'Functions':              12,
    'Date':                   13,
    'String Methods':         14,
    'Array Methods Basic':    15,
    'Spread / Rest':          16,
    'JSON':                   17,
    'BigInt':                 18,
    'Map':                    19,
    'Set':                    20,
    'this':                   21,
    'Scope':                  22,
    'Destructuring':          23,
    'Error Handling':         24,
    'DOM & Events':           25,
    'Intl':                   26,
    'Callbacks':              27,
    'Closures':               28,
    'Higher Order Functions': 29,
    'Array Methods Advanced': 30,
    'Modules':                31,
    'Classes':                32,
    'Promises':               33,
    'async / await':          34,
    'Prototypes':             35,
    'Regular Expressions':    36,
    'Recursion':              37,
    'Iterators':              38,
    'Generators':             39,
    'Symbols':                40,
    'Event Loop':             41,
    'Proxy / Reflect':        42,
    'WeakMap / WeakSet':      43,
    'Memory Management':      44,
    'Advanced OOP':           45,
    'Atomics':                46,
    'ArrayBuffer':            47,
    'SharedArrayBuffer':      48,
    'FinalizationRegistry':   49,
    'DisposableStack':        50,
}

INPUT_FILE  = 'page-data.js'
BACKUP_FILE = 'page-data.js.bak'

def migrate(content: str) -> tuple[str, dict]:
    """Remplace chaque nom de prérequis entre quotes par son ID numérique.
    Retourne (contenu_migré, stats).
    Trie par longueur décroissante pour éviter les substitutions partielles
    (ex: 'Array Methods Basic' avant 'Array Methods Advanced').
    """
    stats = {}
    # Trier par longueur décroissante = sécurité anti-collision
    sorted_names = sorted(PREREQ_NAMES.items(), key=lambda x: -len(x[0]))

    for name, id_ in sorted_names:
        # Remplacer les deux formes de quotes
        before = content.count(f"'{name}'") + content.count(f'"{name}"')
        if before > 0:
            content = content.replace(f"'{name}'", str(id_))
            content = content.replace(f'"{name}"', str(id_))
            stats[name] = before

    return content, stats

def verify(content: str) -> list[str]:
    """Vérifie qu'aucun nom de prérequis connu ne traîne encore dans le fichier."""
    residus = []
    for name in PREREQ_NAMES:
        if f"'{name}'" in content or f'"{name}"' in content:
            residus.append(name)
    return residus

def main():
    print(f"Lecture de {INPUT_FILE}...")
    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        original = f.read()

    print(f"  Taille originale : {len(original):,} octets")

    # Backup
    shutil.copy(INPUT_FILE, BACKUP_FILE)
    print(f"  Backup créé : {BACKUP_FILE}")

    # Migration
    migrated, stats = migrate(original)
    print(f"\nSubstitutions effectuées ({len(stats)} prérequis distincts) :")
    for name, count in sorted(stats.items(), key=lambda x: -x[1]):
        print(f"  {name!r:30s} → {PREREQ_NAMES[name]:2d}   ({count} occurrences)")

    # Vérification
    residus = verify(migrated)
    if residus:
        print(f"\n⚠️  ATTENTION — prérequis non remplacés : {residus}")
    else:
        print("\n✅ Vérification OK — aucun nom résiduel détecté.")

    # Écriture
    with open(INPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(migrated)

    gain = len(original) - len(migrated)
    pct  = gain / len(original) * 100
    print(f"\nTaille après migration : {len(migrated):,} octets")
    print(f"Gain : -{gain:,} octets ({pct:.1f}%)")
    print(f"Fichier migré écrit : {INPUT_FILE}")

if __name__ == '__main__':
    main()
