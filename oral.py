# class Bank:
#     def __init__(self, depozit: float) -> None:
#         self._depozit = depozit
#
#     @property
#     def depozit(self):
#         return self._depozit
#
#     @depozit.setter
#     def depozit(self,new_value):
#         if self._depozit < 0:
#             raise ValueError("Depozit manfiy bo'lishi mumkin emas !")
#         self._depozit = new_value
#
#
# a = Bank(200.0)
# print(f"Depozit: {a.depozit}")
#
# a.depozit = 500.0
# print(f"Ozgartirish: {a.depozit}")


# class Student:
#     def __init__(self,name : str , age : int) -> None :
#         self.name = name
#         self.age = age
#
#     # def __str__(self):
#     #     return f"Name: {self.name} || Age: {self.age}"
#
#     def __repr__(self):
#         return f"Name : {self.name} || Age : {self.age}"
#
# a = Student("Shahzoda",20)
# print(a)
#
# class Account:
#     def __init__(self,balance : float):
#         self.__balance = balance
#
#     @property
#     def balance(self):
#         return self.__balance
#
#     @balance.setter
#     def balance(self,new_balance):
#         if self.__balance < 0:
#             raise ValueError("Balance manfiy bo'lishi mumkin emas")
#         self.__balance = new_balance
#
# a = Account(23000)
# print(a.balance)
#
# a.balance = 25500
# print(f"New balance : {a.balance}")


