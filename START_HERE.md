# Εκκίνηση του Shiftly σε νέο υπολογιστή Windows

## A. Κατέβασμα από το GitHub

1. Στη σελίδα του repository πάτησε **Code → Download ZIP**.
2. Κάνε δεξί κλικ στο ZIP και επίλεξε **Extract All / Εξαγωγή όλων**.
3. Μην ανοίξεις το project μέσα από το συμπιεσμένο ZIP. Χρησιμοποίησε τον φάκελο που δημιουργήθηκε μετά την εξαγωγή.

> Αν χρησιμοποιήσεις `git clone` αντί για ZIP, χρειάζεται Git. Για το Download ZIP δεν χρειάζεται Git.

## B. Προαπαιτούμενα

Εγκατέστησε:

- [Node.js LTS](https://nodejs.org/en/download) — το project χρειάζεται Node.js 22 ή νεότερο.
- [Visual Studio Code](https://code.visualstudio.com/).

Το XAMPP δεν χρησιμοποιείται σε αυτό το project.

Μετά την εγκατάσταση του Node.js, κλείσε όλα τα παράθυρα του VS Code και άνοιξέ το ξανά.

## C. Άνοιγμα του σωστού φακέλου

Στο VS Code επίλεξε **File → Open Folder** και άνοιξε τον φάκελο που περιέχει το αρχείο `package.json`.

Μετά επίλεξε **Terminal → New Terminal**.

## D. Πρώτη εγκατάσταση

Τρέξε τις εντολές μία-μία:

```powershell
node -v
npm.cmd -v
npm.cmd install -g pnpm@11.16.0
pnpm.cmd -v
pnpm.cmd install
```

Οι επιτρεπόμενες build dependencies είναι ήδη καταγεγραμμένες στο `pnpm-workspace.yaml`, επομένως δεν χρειάζεται χειροκίνητη έγκριση.

## E. Εκκίνηση

```powershell
pnpm.cmd run dev
```

Το terminal θα εμφανίσει ένα **Local URL**, συνήθως:

`http://localhost:3000`

Άνοιξε αυτό το URL στον browser. Το terminal πρέπει να παραμείνει ανοιχτό. Για να σταματήσεις την εφαρμογή, πάτησε `Ctrl+C`.

## Local εκτέλεση

- Το `localhost` λειτουργεί μόνο στον συγκεκριμένο υπολογιστή και μόνο όσο τρέχει το `pnpm.cmd run dev`.
- Δεν υπάρχει ενεργό δημόσιο deployment. Η εφαρμογή εκτελείται τοπικά με τις παραπάνω οδηγίες.

## Αν το `node` δεν αναγνωρίζεται

Κλείσε όλα τα παράθυρα του VS Code και άνοιξέ το ξανά. Αν συνεχίσει:

```powershell
$env:Path = "C:\Program Files\nodejs;$env:APPDATA\npm;$env:Path"
```

Έπειτα επανάλαβε τις εντολές της ενότητας **Πρώτη εγκατάσταση**.
