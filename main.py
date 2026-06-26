"""CLI dasturni ishga tushirish."""
from ui import UI
from storage import Storage


def main():
    print("=" * 60)
    print("TALABALAR TARAQQIYOTI VA DAVOMATI BOSHQARUV TIZIMI")
    print("=" * 60)

    storage = Storage()
    ui = UI(storage)
    ui.start()


if __name__ == "__main__":
    main()
